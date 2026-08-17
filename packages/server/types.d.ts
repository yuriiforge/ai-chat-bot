// Bun's default `.md` loader compiles markdown to HTML, so prompt files are
// imported with `with { type: 'text' }` to keep the raw markdown source.
declare module '*.md' {
  const content: string;
  export default content;
}
