# ‘소설’을 검색하면 왜 ‘장편소설’도 나올까? 온톨로지부터 Docker와 파드까지

독서 기록 앱에서 두 가지 요청을 받았다고 하자.

- “소설을 검색하면 장편소설로 등록된 책도 보여 주세요.”
- “검색 서버 하나가 사라져도 다시 두 개가 되도록 해 주세요.”

둘 다 ‘자동으로’ 처리해 달라는 요청이다. 첫 번째에는 **소설에 무엇이 포함되는지**에 대한 규칙이, 두 번째에는 **서버를 몇 개 유지할지**에 대한 설정이 필요하다.

## 1. 온톨로지로 검색의 의미 정하기

지식 표현에서 온톨로지(Ontology)는 특정 분야의 개념과 관계, 그 관계가 따르는 규칙을 명시한 모델이다. 작은 서재라면 이렇게 시작할 수 있다.

| 구분 | 서재에서의 예 |
| --- | --- |
| 클래스 | 작품, 소설, 장편소설, 사람 |
| 클래스 사이의 규칙 | 모든 장편소설은 소설이다. 모든 소설은 작품이다. |
| 개별 대상 | 가상의 책 《여름 우체국》과 작가 윤봄 |
| 대상 사이의 관계 | 윤봄은 《여름 우체국》을 썼다. |

《여름 우체국》에 **장편소설**만 등록해 보자. 프론트엔드에서 `book.genre === '소설'`로 필터링하면 이 책은 빠진다. 상위 개념을 따라가면 결과가 달라진다.

```js
const parent = new Map([['장편소설', '소설'], ['소설', '작품']])

function isA(type, target) {
  const visited = new Set()
  while (type && !visited.has(type)) {
    if (type === target) return true
    visited.add(type)
    type = parent.get(type)
  }
  return false
}

console.log(isA('장편소설', '소설')) // true
console.log(isA('장편소설', '작품')) // true
console.log(isA('소설', '장편소설')) // false
```

마지막 결과는 ‘소설이라는 정보만으로 장편이라고 결론 내릴 수 없다’는 뜻이다. 이 함수는 상위 개념이 하나인 계층만 따라간다. 실제 온톨로지에서는 여러 상위 개념이나 ‘썼다’와 ‘저자가 있다’가 서로 역관계라는 규칙도 표현할 수 있다.

여기서 중요한 설계 질문이 하나 더 생긴다. **‘여름’은 장르일까, 주제일까?** 여름을 다룬 시집도 있다. 그래서 ‘여름’을 ‘소설’ 아래에 넣으면 시집까지 소설로 분류할 위험이 있다. ‘주제로 다룬다’라는 관계를 따로 두면 장르와 주제를 조합해 검색할 수 있다.

## 2. Docker로 실행 환경을 묶기

이제 검색 기능을 웹으로 제공해 보자. 개발 환경에서는 Node 버전과 설치된 패키지를 알고 있다. 다른 컴퓨터에서 같은 앱을 실행하려면 그 조건도 함께 전달해야 한다.

Docker(도커)는 앱과 실행에 필요한 파일을 이미지로 만들고 컨테이너로 실행할 수 있게 해 준다.

- **Dockerfile**은 이미지를 만드는 절차를 적은 파일이다.
- **이미지**는 앱과 필요한 라이브러리 등을 담은 읽기 전용 템플릿이다.
- **컨테이너**는 이미지를 바탕으로 만든 실행 인스턴스다. 같은 이미지에서 여러 개를 만들 수 있다.

예를 들어 정적 Vue 앱이라면 Node로 빌드한 뒤 최종 이미지에는 웹 서버와 `dist`만 담을 수 있다. SSR 앱은 요청을 처리할 서버 실행 환경도 필요하다.

### 실습 A. 이미지 하나에서 컨테이너 두 개 띄우기

Docker가 실행 중인 로컬 환경에서 연습한다. 검색 앱을 만들기 전에 기본 Nginx 화면으로 실행 단위만 확인해 보자.

```bash
docker run -d --name shelf-a -p 127.0.0.1:8081:80 nginx:alpine
docker run -d --name shelf-b -p 127.0.0.1:8082:80 nginx:alpine
docker ps --filter name=shelf-
```

브라우저에서 `http://localhost:8081`과 `http://localhost:8082`를 열어 보자. 두 컨테이너 내부에서는 모두 80번 포트를 쓰지만 내 컴퓨터에서 접근하는 포트가 다르다.

```bash
docker stop shelf-a
docker ps --filter name=shelf-
```

8082에서는 계속 응답한다. 위 명령에는 복제본 두 개를 유지하라는 설정이 없어서 사라진 자리를 채울 새 컨테이너가 생기지 않는다. 확인 후 실습용 컨테이너만 정리한다.

```bash
docker rm -f shelf-a shelf-b
```

## 3. 오케스트레이션으로 서버 두 개 유지하기

컨테이너 오케스트레이션은 컨테이너를 어느 서버에 배치할지, 몇 개를 실행할지, 장애나 업데이트에 어떻게 대응할지를 자동으로 관리하는 일이다. Kubernetes(쿠버네티스)가 대표적인 도구다.

Vue에서 상태를 바꾸면 화면이 그 상태에 맞게 갱신되는 과정을 떠올려 보자. Kubernetes에서는 컨트롤러가 원하는 상태와 실제 상태를 계속 비교하고 차이를 줄인다. 새 파드를 실행할 자원이 부족하다면 원하는 수에 도달하지 못할 수도 있다.

## 4. 파드 두 개와 컨테이너 두 개는 어떻게 다를까?

파드(Pod)는 Kubernetes가 배치하는 가장 작은 실행 단위다. 한 파드에 하나 이상의 컨테이너가 들어간다. 같은 파드의 컨테이너는 같은 노드에서 실행되고 IP와 포트 공간을 공유한다. 볼륨을 함께 마운트해 파일도 공유할 수 있다.

| 구성 | 파드 하나가 사라지면 |
| --- | --- |
| 파드 1개에 웹 서버와 로그 수집기 | 두 컨테이너가 함께 사라진다. |
| 파드 2개에 웹 서버를 하나씩 배치 | 다른 파드의 웹 서버는 계속 실행될 수 있다. |

검색 서버를 두 벌 유지하고 싶다면 Deployment의 `replicas`를 2로 지정한다. Deployment가 ReplicaSet을 관리하고, ReplicaSet이 파드 수를 맞춘다. 컨테이너가 종료되어 같은 파드 안에서 재시작되는 경우와 파드 자체가 교체되는 경우도 구분하자.

### 실습 B. 파드 하나를 삭제하면 이름이 어떻게 바뀔까?

`kubectl`과 로컬 실습용 Kubernetes 클러스터가 필요하다. 먼저 연결 대상을 확인한다. 회사나 운영 클러스터라면 여기서 멈춘다.

```bash
kubectl config current-context
```

로컬 실습 환경이 맞고 아래 네임스페이스가 없을 때만 진행한다. 생성에 실패하면 기존 공간을 사용하지 않는다.

```bash
kubectl create namespace shelf-lab
kubectl -n shelf-lab create deployment shelf --image=nginx:alpine --replicas=2
kubectl -n shelf-lab rollout status deployment/shelf --timeout=90s
kubectl -n shelf-lab get pods -w
```

두 파드의 이름을 기록한다. 다른 터미널에서 아래의 `POD_NAME`을 방금 본 이름 하나로 바꿔 실행한다.

```bash
kubectl -n shelf-lab delete pod POD_NAME
```

첫 터미널을 보자. 기존 이름 하나는 남고 새 이름이 등장한다. 삭제 중인 파드와 새 파드가 잠시 함께 보일 수 있다. 두 개가 다시 Ready 상태가 되면 Ctrl+C로 관찰을 끝낸다. 마지막 명령은 이번에 만든 실습 공간과 그 안의 자원을 함께 지운다.

```bash
kubectl -n shelf-lab delete namespace shelf-lab
```

이 실습에서 확인하는 것은 복제본 수의 회복이다. 실제 요청을 준비된 파드로 전달하려면 Service와 준비 상태 검사도 살펴봐야 한다.

## 다시 서재로

‘여름을 다룬 소설’을 찾으려면 장르의 포함 관계와 주제의 의미부터 정한다. 그 검색 기능을 이미지로 묶을 때는 Docker를, 실행 중인 복제본 수를 유지할 때는 Kubernetes의 오케스트레이션을 활용할 수 있다. 이때 복제하는 단위가 파드다.

작은 개인 서재라면 첫 실험은 간단하다. 장편소설 한 권과 시집 한 권에 똑같이 ‘여름’을 붙여 보자. ‘여름’ 검색에는 두 권, ‘여름을 다룬 소설’ 검색에는 한 권이 나온다면 처음 정한 규칙이 화면까지 제대로 전달된 것이다.

## 참고 문서

- [W3C · OWL 2 Primer](https://www.w3.org/TR/owl2-primer/)
- [Docker · Docker overview](https://docs.docker.com/get-started/docker-overview/)
- [Kubernetes · Overview](https://kubernetes.io/docs/concepts/overview/)
- [Kubernetes · Pods](https://kubernetes.io/docs/concepts/workloads/pods/)
- [Kubernetes · Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
