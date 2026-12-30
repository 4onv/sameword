import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Command } from 'cmdk'
import { parts } from 'sameword'
import { cmdkFilter } from 'sameword/adapters'

const people = ['أحمد علي', 'عبد الرحمن', 'فاطمة الزهراء', 'Łukasz Żak', 'Anna Müller', 'José Pérez', 'Nguyễn Văn An', 'İrem Yılmaz', 'Ђорђе Петровић', '서울 김', 'हिन्दी शर्मा']
const tries = ['احمد', 'عبدالرحمن', 'lukasz', 'mueller', 'nguyen', 'irem', 'djordje', 'ㅅㅇ', 'हिंदी']

function Menu({ title, filter, search, marked }) {
  return (
    <section>
      <h2>{title}</h2>
      <Command filter={filter} label={title}>
        <Command.Input value={search} readOnly aria-label={title} />
        <Command.List>
          <Command.Empty>Nothing found</Command.Empty>
          {people.map((name) => (
            <Command.Item key={name} value={name}>
              <bdi>{marked ? parts(name, search).map((p, i) => (p.match ? <mark key={i}>{p.text}</mark> : p.text)) : name}</bdi>
            </Command.Item>
          ))}
        </Command.List>
      </Command>
    </section>
  )
}

function App() {
  const [search, setSearch] = useState('احمد')
  return (
    <main>
      <h1>The same menu, with one line more</h1>
      <input autoFocus dir="auto" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Type a name" aria-label="Type a name" />
      <p>{tries.map((t) => <button key={t} onClick={() => setSearch(t)}><bdi>{t}</bdi></button>)}</p>
      <div className="two">
        <Menu title="cmdk" search={search} />
        <Menu title="cmdk with sameword" search={search} filter={cmdkFilter} marked />
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
