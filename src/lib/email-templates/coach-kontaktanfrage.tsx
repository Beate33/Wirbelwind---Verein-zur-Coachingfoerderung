import * as React from 'react'
import { Body, Container, Head, Heading, Hr, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  coachName?: string
  name?: string
  email?: string
  telefon?: string
  nachricht?: string
  anVerein?: boolean
}

const Email = ({ coachName, name, email, telefon, nachricht, anVerein }: Props) => (
  <Html lang="de" dir="ltr">
    <Head />
    <Preview>Neue Kontaktanfrage über die Wirbelwind-Coach-Karte</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={kicker}>WIRBELWIND · COACH-NETZWERK</Text>
        <Heading style={h1}>
          {anVerein ? `Kontaktanfrage an ${coachName ?? 'eine:n Coach'}` : `Hallo ${coachName ?? ''}, du hast eine Anfrage`}
        </Heading>
        <Text style={text}>
          {anVerein
            ? 'Zur Info für den Verein: Über die Coach-Karte wurde diese Anfrage gesendet.'
            : 'Über die Coach-Karte auf wirbelwind-verein.de möchte jemand mit dir in Kontakt kommen. Antworte einfach auf diese E-Mail – deine Antwort geht direkt an die anfragende Person.'}
        </Text>
        <Section style={box}>
          <Text style={label}>Name</Text>
          <Text style={value}>{name}</Text>
          <Text style={label}>E-Mail</Text>
          <Text style={value}>{email}</Text>
          {telefon ? (<><Text style={label}>Telefon</Text><Text style={value}>{telefon}</Text></>) : null}
          <Text style={label}>Nachricht</Text>
          <Text style={{ ...value, whiteSpace: 'pre-wrap' }}>{nachricht}</Text>
        </Section>
        <Hr style={hr} />
        <Text style={foot}>Wirbelwind Verein für Coachingförderung · post@wirbelwind-verein.de</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) =>
    d['anVerein'] ? `Kontaktanfrage an ${d['coachName'] ?? 'Coach'} über die Karte` : 'Neue Anfrage über die Wirbelwind-Coach-Karte',
  displayName: 'Kontaktanfrage an Coach',
  previewData: { coachName: 'Beate', name: 'Maria Muster', email: 'maria@example.com', telefon: '0151 123456', nachricht: 'Hallo, ich suche Unterstützung für meinen Sohn (12).' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif', color: '#2b3a4a' }
const container = { padding: '28px 24px', maxWidth: '560px' }
const kicker = { fontSize: '11px', letterSpacing: '2px', color: '#2f8fc4', fontWeight: 700, margin: 0 }
const h1 = { fontSize: '22px', margin: '10px 0 14px', color: '#22303f' }
const text = { fontSize: '14px', lineHeight: '22px' }
const box = { backgroundColor: '#f2f8fb', borderRadius: '12px', padding: '6px 18px 12px' }
const label = { fontSize: '11px', color: '#6b7b8c', textTransform: 'uppercase' as const, margin: '12px 0 2px' }
const value = { fontSize: '14px', margin: 0, lineHeight: '21px' }
const hr = { borderColor: '#e3ecf1', margin: '24px 0 12px' }
const foot = { fontSize: '12px', color: '#6b7b8c' }
