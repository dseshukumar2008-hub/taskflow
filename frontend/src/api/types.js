/**
 * @typedef {Object} Task
 * @property {number} id
 * @property {string} title
 * @property {1|2|3} priority - 3 = High, 2 = Medium, 1 = Low
 * @property {string} deadline - DDMMYYYY
 * @property {boolean} completed
 */

/**
 * @typedef {Object} Step
 * @property {'linkedList'|'hashTable'|'maxHeap'|'bst'|'manager'} structure
 * @property {string} kind
 */

/**
 * @typedef {Object} Operation
 * @property {'create'|'update'|'complete'|'delete'|'execute-next'|'search'|'peek'|'traverse'} type
 * @property {number|null} taskId
 * @property {string} summary
 * @property {'success'|'found'|'not-found'|'error'} result
 * @property {Step[]} steps
 */

/**
 * @typedef {Object} State
 * @property {string} today
 * @property {boolean} inSync
 * @property {Task[]} tasks
 * @property {Object} structures
 */

export {};
