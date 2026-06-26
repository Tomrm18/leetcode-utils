import type { Difficulty, Problem } from "../src/index.js"
import { writeFileSync } from 'fs'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

// helper function to pass in a query and variables to fetch from graphql
async function graphql(query: string, variables = {}) {
    const res = await fetch("https://leetcode.com/graphql", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ query, variables })
    })
    return res.json()
}

const problems: {
  questionFrontendId: string
  title: string
  titleSlug: string
  difficulty: string
}[] = []

const PAGE_SIZE = 100
let skip = 0

// get all leetcode problems ids
while (true) {
  const listData = await graphql(`
    query ($skip: Int, $limit: Int) {
      problemsetQuestionListV2(
        categorySlug: ""
        limit: $limit
        skip: $skip
      ) {
        questions {
          questionFrontendId
          title
          titleSlug
          difficulty
        }
      }
    }
  `, { skip, limit: PAGE_SIZE })

  console.log(listData)
  const questions = listData.data.problemsetQuestionListV2.questions
  problems.push(...questions)
  console.log(`Fetched ${problems.length} problems so far...`)

  if (questions.length < PAGE_SIZE) break
  skip += PAGE_SIZE
  await sleep(300)
}

console.log("len problems = ", problems.length)

// fetch each problems full detail individually
const enriched: Problem[] = []

for (const problem of problems) {
  const detail = await graphql(`
    query ($titleSlug: String!) {
      question(titleSlug: $titleSlug) {
        topicTags { name }
      }
    }
  `, { titleSlug: problem.titleSlug })

  console.log("detail = ", detail)

    enriched.push({
    id: problem.questionFrontendId,
    title: problem.title,
    titleSlug: problem.titleSlug,
    difficulty: problem.difficulty as Difficulty,
    topics: detail.data.question.topicTags.map((t: any) => t.name),
    })

    writeFileSync('./src/data/problems.json', JSON.stringify(enriched, null, 2))

  // sleep to avoid being rate limited
  await sleep(300)
}