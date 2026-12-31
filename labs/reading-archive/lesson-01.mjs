/**
 * 서재 01 | 카뮈가 쓴 책과 카뮈를 다룬 책
 * 실행: node lesson-01.mjs
 * 작품과 저자 연결은 검색 실습을 위한 가상 설정이며 실제 서지 정보가 아니다.
 * 관계의 방향은 항상 작품 → 대상이다.
 */
import assert from 'node:assert/strict'

const entities = new Map([
  ['camus', { type: 'Person', label: '알베르 카뮈' }],
  ['yun', { type: 'Person', label: '윤봄' }],
  ['absurd', { type: 'Concept', label: '부조리' }],
  ['a', { type: 'Work', label: '가상 작품 A' }],
  ['b', { type: 'Work', label: '가상 평론 B' }],
  ['c', { type: 'Work', label: '가상 에세이 C' }],
])

// 작은 온톨로지. 관계마다 연결할 수 있는 두 대상의 종류를 정한다.
const relations = new Map([
  ['writtenBy', ['Work', 'Person']],
  ['aboutPerson', ['Work', 'Person']],
  ['explores', ['Work', 'Concept']],
])

// 위 규칙에 따라 기록한 개별 사실. 작품 한 편에 관계가 여러 개일 수 있다.
const facts = [
  ['a', 'writtenBy', 'camus'],
  ['a', 'explores', 'absurd'],
  ['b', 'writtenBy', 'yun'],
  ['b', 'aboutPerson', 'camus'],
  ['b', 'explores', 'absurd'],
  ['c', 'writtenBy', 'yun'],
]

function validate([from, relation, to]) {
  const pair = relations.get(relation)
  if (!pair || entities.get(from)?.type !== pair[0] || entities.get(to)?.type !== pair[1]) {
    throw new TypeError(`허용되지 않은 관계: ${from} → ${relation} → ${to}`)
  }
}
facts.forEach(validate)

function works(relation, target) {
  return facts.filter(([, r, to]) => r === relation && to === target)
    .map(([id]) => entities.get(id).label)
}

assert.deepEqual(works('writtenBy', 'camus'), ['가상 작품 A'])
assert.deepEqual(works('aboutPerson', 'camus'), ['가상 평론 B'])
assert.deepEqual(works('explores', 'absurd'), ['가상 작품 A', '가상 평론 B'])
assert.throws(() => validate(['a', 'writtenBy', 'absurd']), TypeError)
assert.throws(() => validate(['camus', 'writtenBy', 'a']), TypeError)
assert.throws(() => validate(['a', 'unknown', 'yun']), TypeError)

console.log('카뮈가 쓴 책:', works('writtenBy', 'camus').join(', '))
console.log('카뮈를 다룬 책:', works('aboutPerson', 'camus').join(', '))
console.log('부조리를 다룬 책:', works('explores', 'absurd').join(', '))
