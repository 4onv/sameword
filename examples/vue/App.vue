<script setup>
import { computed, ref } from 'vue'
import { filter, parts } from 'sameword'

const people = ['أحمد علي', 'عبد الرحمن', 'فاطمة الزهراء', 'Łukasz Żak', 'Anna Müller', 'José Pérez', 'Nguyễn Văn An', 'İrem Yılmaz', 'Ђорђе Петровић', '서울 김', 'हिन्दी शर्मा']
const tries = ['احمد', 'عبدالرحمن', 'lukasz', 'mueller', 'nguyen', 'irem', 'djordje', 'ㅅㅇ', 'हिंदी']

const search = ref(tries[0])
const ordinary = computed(() => people.filter((name) => name.toLowerCase().includes(search.value.toLowerCase())))
const matched = computed(() => filter(people, search.value))
</script>

<template>
  <main>
    <h1>The same search, with and without sameword</h1>
    <input v-model="search" autofocus dir="auto" placeholder="Type a name" aria-label="Type a name">
    <p><button v-for="word in tries" :key="word" @click="search = word"><bdi>{{ word }}</bdi></button></p>
    <div class="two">
      <section>
        <h2>Plain Vue</h2>
        <ul aria-live="polite">
          <li v-if="!ordinary.length">Nothing found</li>
          <li v-for="name in ordinary" :key="name"><bdi>{{ name }}</bdi></li>
        </ul>
      </section>
      <section>
        <h2>Vue with sameword</h2>
        <ul aria-live="polite">
          <li v-if="!matched.length">Nothing found</li>
          <li v-for="name in matched" :key="name">
            <bdi><template v-for="(part, i) in parts(name, search)" :key="i"><mark v-if="part.match">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template></bdi>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>
