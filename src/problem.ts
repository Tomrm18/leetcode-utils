import type { Problem } from './types.js'
import problemData from './data/problems.json' with { type: 'json' }
import { getRandomElement } from './utils.js'

export function getProblems(): Problem[] {
  return problemData as Problem[]
}

export function getRandomProblem(): Problem | undefined {
    const problems: Problem[] = problemData as Problem[]

    let problem = getRandomElement(problems)

    while (!problem) {
        problem = getRandomElement(problems)
    }

    return problem
}

