import pdfMake from 'pdfmake/build/pdfmake';
import fonts from 'pdfmake/build/vfs_fonts';
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import type { ComponentProps } from 'store/store';

const ink = '#191A18',
  muted = '#454641',
  accent = '#FA512D',
  rust = '#B33417';
const inset = 44;
function flatten(items: ComponentProps[]): ComponentProps[] {
  return items.flatMap((item) =>
    item.components ? flatten(item.components) : [item],
  );
}

function section(label: string): Content {
  return {
    headlineLevel: 1,
    text: [{ text: '— ', color: accent }, label],
    fontSize: 17,
    bold: true,
    color: ink,
    margin: [0, 10, 0, 4],
  };
}

function paragraph(value: string): Content {
  return { text: value, margin: [0, 0, 0, 5] };
}

function resumeContent(items: ComponentProps[]): Content[] {
  const blocks: Content[] = [];
  for (let i = 0; i < items.length; i++) {
    const current = items[i];
    const value = current.paragraph;
    if (!value) continue;
    if (current.variant === 'h6') {
      blocks.push(section(value));
    } else if (current.variant === 'subtitle1') {
      const [position, ...company] = value.split(' • ');
      const isJob = items[i + 1]?.variant === 'body2';
      const stack: Content[] = [];
      if (isJob) {
        const date = items[++i].paragraph || '';
        stack.push({
          columns: [
            {
              width: '*',
              text: position,
              bold: true,
              fontSize: 13,
              color: ink,
            },
            {
              width: 'auto',
              text: date,
              fontSize: 10,
              bold: true,
              color: rust,
              margin: [0, 2, 0, 0],
            },
          ],
          columnGap: 9,
          margin: [0, 13, 0, 2],
        });
        stack.push({
          text: company.join(' · '),
          color: ink,
          bold: true,
          margin: [0, 0, 0, 4],
        });
      } else {
        stack.push({
          text: value,
          bold: true,
          color: ink,
          fontSize: 11,
          margin: [0, 2, 0, 0],
        });
      }
      const description = items[i + 1];
      if (description?.variant === 'body1' && description.paragraph) {
        stack.push(paragraph(description.paragraph));
        i++;
      }
      // Keep each role together unless its description could exceed an A4 page.
      blocks.push({
        stack,
        unbreakable: (description?.paragraph?.length || 0) < 2400,
      });
    } else {
      blocks.push(paragraph(value));
    }
  }
  return blocks;
}

export function resumePdf(items: ComponentProps[]): Promise<Blob> {
  const [title, ...content] = flatten(items);
  const [rawName, role] = title?.paragraph?.split(' – ') || [];
  if (!rawName || !role || !content.some((c) => c.variant === 'body2'))
    throw new Error('Incomplete resume');
  const name = rawName
    .toLowerCase()
    .replace(/\b[a-z]/g, (c) => c.toUpperCase());
  const contacts = content.filter(
    (c) =>
      c.name === 'chip' &&
      c.label &&
      /^(mailto:|https:\/\/)/i.test(c.href || '') &&
      c.label !== 'Download CV',
  );
  const doc: TDocumentDefinitions = {
    info: { title: name + ' — Resume', author: name },
    pageSize: 'A4',
    pageMargins: [inset, 34, inset, 50],
    defaultStyle: {
      font: 'Roboto',
      fontSize: 10.4,
      lineHeight: 1.085,
      color: muted,
    },
    footer: (page, count) => ({
      margin: [inset, 6, inset, 0],
      columns: [
        {
          text: [{ text: 'PY   ', color: accent, bold: true }, name],
          color: ink,
        },
        { text: page + '  /  ' + count, alignment: 'right' },
      ],
      fontSize: 9,
    }),
    content: [
      {
        text: [name, { text: '.', color: accent }],
        fontSize: 35,
        bold: true,
        color: ink,
        lineHeight: 1,
      },
      {
        text: role,
        fontSize: 10.5,
        characterSpacing: 1,
        bold: true,
        color: rust,
        margin: [0, 2, 0, 7],
      },
      {
        text: [
          ...contacts.map((c) => ({ text: c.label + '      ', link: c.href })),
          {
            text: 'Online resume',
            link: 'https://paul-yakhontov.github.io/#/resume',
          },
        ],
        fontSize: 10,
        bold: true,
        color: ink,
        margin: [0, 0, 0, 4],
      },
      ...resumeContent(content),
    ],
    pageBreakBefore: (node, following) =>
      node.headlineLevel === 1 && following.length === 0,
  };
  return new Promise((resolve) =>
    pdfMake.createPdf(doc, undefined, undefined, fonts).getBlob(resolve),
  );
}
