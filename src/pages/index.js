import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

const FeaturedAddons = [
  {
    title: 'A Magic Way',
    badge: 'Addons • 1.6M Downloads',
    description:
      'An addon offering 100+ spells. Create your own spellbook with various types and casting weapons to personalize your magic experience.',
    docLink: 'https://www.curseforge.com/minecraft-bedrock/addons/a-magic-way',
  },
  {
    title: 'Magnificent Minimap',
    badge: 'Addons • 1.2M Downloads',
    description:
      'A realtime, responsive, and configurable minimap addon for Minecraft Bedrock.',
    docLink: 'https://www.curseforge.com/minecraft-bedrock/addons/magnificent-minimap',
  },
  {
    title: 'Roll and Stamina',
    badge: 'Addons • 1.1M Downloads',
    description:
      'Adds roll and stamina mechanics to Minecraft, allowing players to perform rolls, consume stamina when moving, and take temporary speed reductions on damage.',
    docLink: 'https://www.curseforge.com/minecraft-bedrock/addons/roll-and-stamina',
  },
];

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className="hero hero--dark">
      <div className="container text--center padding-vert--lg">
        <Heading as="h1" className="hero__title">
          {siteConfig.title}
        </Heading>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className="margin-top--lg">
          <Link
            className="button button--primary button--lg margin-horiz--sm margin-bottom--sm"
            to="/docs/intro">
            Explore Documentation →
          </Link>
          <Link
            className="button button--secondary button--lg margin-horiz--sm margin-bottom--sm"
            href="https://www.curseforge.com/members/qduoubp/projects">
            See Curseforge
          </Link>
          <Link
            className="button button--secondary button--lg margin-horiz--sm margin-bottom--sm"
            href="https://mcpedl.com/user/qduoubp/">
            See MCPEDL
          </Link>
        </div>
      </div>
    </header>
  );
}

function AddonCard({title, badge, description, docLink}) {
  return (
    <div className={clsx('col col--4 margin-bottom--lg')}>
      <div className="card shadow--md" style={{height: '100%'}}>
        <div className="card__header">
          <span className="badge badge--primary margin-bottom--sm">{badge}</span>
          <Heading as="h3">{title}</Heading>
        </div>
        <div className="card__body">
          <p>{description}</p>
        </div>
        <div className="card__footer">
          <Link className="button button--outline button--primary button--block" href={docLink}>
            View Addon
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={siteConfig.title}
      description="High-performance Bedrock Edition add-ons, scripting APIs, and custom mechanics.">
      <HomepageHeader />
      <main className="padding-vert--xl">
        <div className="container">
          <Heading as="h2" className="margin-bottom--lg">
            Featured Add-ons
          </Heading>
          <div className="row">
            {FeaturedAddons.map((addon, idx) => (
              <AddonCard key={idx} {...addon} />
            ))}
          </div>
        </div>
      </main>
    </Layout>
  );
}