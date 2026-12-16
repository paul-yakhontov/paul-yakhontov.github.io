import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectAllPages } from 'store/store';
import { Arrow, contacts } from '../Nav/NavBar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import DownloadCV from './DownloadCV';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import ListItem from '@mui/material/ListItem';
import Avatar from '@mui/material/Avatar';
import { ResponsiveStyleValue, SystemStyleObject } from '@mui/system';
import { ComponentProps } from '@store/store';

interface GenerateStackProps {
  components: ComponentProps[];
  direction?: ResponsiveStyleValue<
    'row' | 'row-reverse' | 'column' | 'column-reverse'
  >;
  sx?: SystemStyleObject;
}

const GenerateStack: React.FC<GenerateStackProps> = ({
  components,
  direction,
  sx = {},
}) => {
  return (
    <Stack className="componentStack" direction={direction} spacing={1} sx={sx}>
      <GenerateComponents components={components} />
    </Stack>
  );
};
interface GenerateComponentsProps {
  components: ComponentProps[];
}

const GenerateComponents: React.FC<GenerateComponentsProps> = ({
  components,
}) => (
  <>
    {components.map((c, i) => {
      switch (c.name) {
        case 'typography':
          return (
            <Typography
              key={i}
              align={c.align}
              variant={c.variant}
              gutterBottom
              sx={c.sx}
            >
              {c.paragraph}
            </Typography>
          );

        case 'divider':
          return (
            <Divider
              key={i}
              sx={c.sx}
              orientation={c.orientation}
              textAlign={c.textAlign}
              flexItem
            >
              {c.paragraph}
            </Divider>
          );

        case 'stack':
          return (
            <GenerateStack
              key={i}
              direction={c.direction}
              components={c.components!}
              sx={c.sx}
            />
          );

        case 'listItem':
          return (
            <ListItem key={i} sx={c.sx}>
              {c.paragraph}
            </ListItem>
          );

        case 'chip':
          if (c.label === 'Download CV') return <DownloadCV key={i} />;
          return (
            <Chip
              key={i}
              label={c.label}
              sx={c.sx}
              component="a"
              href={c.href}
              clickable
            />
          );

        case 'avatar':
          return <Avatar key={i} alt={c.alt || ''} src={c.src} sx={c.sx} />;

        case 'box':
          return (
            <Box key={i} sx={c.sx}>
              <GenerateComponents components={c.components!} />
            </Box>
          );

        case 'image':
          return (
            <Box
              key={i}
              component="img"
              src={c.src}
              alt={c.alt || ''}
              sx={c.sx}
            />
          );

        default:
          return null;
      }
    })}
  </>
);

function Seal() {
  return (
    <svg className="seal" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="60" fill="var(--accent)" />
      <defs>
        <path id="ring" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0" />
      </defs>
      <text fontSize="10" fontWeight="700" letterSpacing="1.65">
        <textPath href="#ring" textLength="281">
          SOFTWARE ENGINEERING • AGENTIC AI •{' '}
        </textPath>
      </text>
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          d="M60 30v60"
          stroke="currentColor"
          strokeWidth="6"
          transform={'rotate(' + i * 22.5 + ' 60 60)'}
        />
      ))}
    </svg>
  );
}

function Hero({ photo }: { photo?: ComponentProps }) {
  const { linkedIn } = contacts(useSelector(selectAllPages));
  return (
    <section className="hero">
      <div className="intro">
        <div className="kicker">Engineering&nbsp;Lead. Software&nbsp;Engineer. AI&nbsp;Practitioner.</div>
        <h1>
          Pavlo
          <br />
          Yakhontov<span>.</span>
        </h1>
        <p>
          Building software since 2017. Leading teams, designing systems, and
          leveraging agentic AI to deliver across technology stacks.
        </p>
        <div className="actions">
          <Link className="primary" to="/resume">
            View resume <Arrow />
          </Link>
          {linkedIn && (
            <a href={linkedIn}>
              LinkedIn <Arrow diagonal />
            </a>
          )}
        </div>
      </div>
      <figure>
        <div className="portrait">
          <img
            src={photo?.src || '/avatar.jpg'}
            alt={photo?.alt || 'Pavlo Yakhontov'}
          />
        </div>
        <Seal />
        <figcaption>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.8" />
          </svg>
          Based in Budapest, Hungary
        </figcaption>
      </figure>
    </section>
  );
}

// Firebase separates roles with dividers and stores their dates as body2.
function ResumeSections({ items }: { items: ComponentProps[] }) {
  const groups: ComponentProps[][] = [];
  for (const item of items) {
    if (item.name === 'divider' || item.variant === 'h6') groups.push([]);
    if (item.name !== 'divider') {
      if (!groups.length) groups.push([]);
      groups[groups.length - 1].push(item);
    }
  }
  return (
    <>
      {groups.map((group, i) => {
        if (!group.length) return null;
        const heading =
          group[0].variant === 'h6' ? group[0].paragraph : undefined;
        const content = heading ? group.slice(1) : group;
        const [role, date, ...details] = content;
        if (role?.variant === 'subtitle1' && date?.variant === 'body2') {
          const [position, ...company] = (role.paragraph || '').split(' • ');
          return (
            <section className="job" key={i}>
              {heading && <h2>{heading}</h2>}
              <div className="jobRow">
                <div className="period">{date.paragraph}</div>
                <div>
                  <h3>{position}</h3>
                  <div className="company">{company.join(' · ')}</div>
                  <GenerateComponents components={details} />
                </div>
              </div>
            </section>
          );
        }
        return (
          <section className="cvPart" key={i}>
            {heading && <h2>{heading}</h2>}
            <GenerateComponents components={content} />
          </section>
        );
      })}
    </>
  );
}

export default function GeneratedPage({
  component = [],
}: {
  component?: ComponentProps[];
}) {
  const { pathname } = useLocation();
  const [first, ...rest] = component;
  const [picture, story] = first?.components || [];
  if (pathname === '/about' && story?.components) {
    return (
      <main>
        <Hero photo={picture?.components?.[0]} />
        <section className="story split">
          <div>
            <div className="kicker">01 / About</div>
            <h2>
              My story<span>.</span>
            </h2>
          </div>
          <article>
            <GenerateComponents components={story.components} />
          </article>
        </section>
        <section className="work">
          <div className="kicker">02 / Expertise</div>
          <GenerateComponents
            components={rest[0]?.name === 'divider' ? rest.slice(1) : rest}
          />
        </section>
        <footer>
          <Link to="/resume">
            Explore my resume <Arrow />
          </Link>
        </footer>
      </main>
    );
  }
  if (pathname === '/resume' && first?.paragraph) {
    return (
      <main className="resume">
        <div className="kicker">Resume</div>
        <h1>
          {first.paragraph.split(' – ')[0].toLowerCase()}
          <span>.</span>
        </h1>
        <p className="role">{first.paragraph.split(' – ')[1]}</p>
        <ResumeSections items={rest} />
      </main>
    );
  }
  return (
    <main>
      <GenerateComponents components={component} />
    </main>
  );
}
