import type { EditorThemeClasses } from 'lexical';

const theme: EditorThemeClasses = {
  paragraph: 'mb-2 last:mb-0',
  text: {
    bold: 'font-bold',
    italic: 'italic',
    underline: 'underline',
    strikethrough: 'line-through',
  },
  list: {
    nested: {
      listitem: 'list-none',
    },
    ol: 'list-decimal ml-5',
    ul: 'list-disc ml-5',
    listitem: 'ml-2',
  },
  heading: {
    h1: 'text-3xl font-bold mt-4 mb-2',
    h2: 'text-2xl font-semibold mt-3 mb-1',
  }
};

export default theme;