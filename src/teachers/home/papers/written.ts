import type { Grid } from './lists';

/** What a reader wrote of a photo, a line for each line of the paper and a bar between the columns, as a grid. A line that
 * begins with a bar has nothing in its first column. */
export function gridOf(text: string): Grid {
  const rows = text
    .split('\n')
    .map((line) => line.trim())
    // The line under the names of the columns, and the fences some of them put around it.
    .filter((line) => line && !/^[|\s:-]*$|^```/u.test(line))
    .map((line) => line.split('|').map((cell) => cell.replaceAll('**', '').trim()));
  return { name: '', rows };
}
