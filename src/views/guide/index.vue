<template>
  <div class="guide">
    <el-card shadow="never" class="intro">
      <p>
        Uzaktan bağlanma işi <strong>FenixRemote uygulamasında</strong> yapılır.
        Bu panel arka ofistir: kimin hangi cihaza bağlanabileceğini düzenler ve
        kimin ne zaman bağlandığını kayıt altında tutar.
      </p>
    </el-card>

    <el-card shadow="never">
      <h2>Günlük kullanım</h2>
      <ol class="steps">
        <li v-for="(s, i) in visibleSteps" :key="i">
          <span class="num" aria-hidden="true">{{ i + 1 }}</span>
          <div>
            <h3>{{ s.title }}</h3>
            <p>{{ s.text }}</p>
            <router-link v-if="s.to" :to="s.to" class="go">{{ s.link }} →</router-link>
          </div>
        </li>
      </ol>
    </el-card>

    <el-card shadow="never">
      <h2>Menüde ne nerede?</h2>
      <div class="map">
        <section v-for="sec in sections" :key="sec.title">
          <h3>{{ sec.title }}</h3>
          <dl>
            <template v-for="item in sec.items" :key="item.name">
              <dt><router-link :to="{ name: item.name }">{{ item.label }}</router-link></dt>
              <dd>{{ item.desc }}</dd>
            </template>
          </dl>
        </section>
      </div>
    </el-card>

    <el-card v-if="isAdmin" shadow="never">
      <h2>Şimdilik dokunmanız gerekmeyenler</h2>
      <ul class="later">
        <li><strong>Tek oturum açma (SSO):</strong> Google veya kurumsal hesapla giriş için; kullanmıyorsanız boş kalabilir.</li>
        <li><strong>Sunucu yönetimi:</strong> Deneysel, ileri düzey sunucu komutları.</li>
        <li><strong>Oturumlar:</strong> Yalnızca şüpheli bir girişi kapatmak gerektiğinde.</li>
        <li><strong>Paylaşım linkleri:</strong> Web istemciden açılan geçici erişim linkleri.</li>
      </ul>
    </el-card>
  </div>
</template>

<script setup>
  import { computed } from 'vue'
  import { useRouteStore } from '@/store/router'
  import { navSections } from '@/layout/fenix-nav'

  const routeStore = useRouteStore()
  const names = computed(() => {
    const s = new Set()
    const walk = rs => rs.forEach(r => { if (r.name) s.add(r.name); if (r.children) walk(r.children) })
    walk(routeStore.routes)
    return s
  })
  const isAdmin = computed(() => names.value.has('Peer'))

  const adminSteps = [
    { title: 'Anlık destek: müşteriye kod verin', to: { name: 'SupportSessions' }, link: 'Destek oturumları',
      text: 'Destek oturumları sayfasında "Kod oluştur" deyin. Müşteri portal adresine girip kodu yazar, inen dosyayı açar; listede "Müşteri hazır" görününce "Bağlan"a basın, müşteri ekranda kabul eder.' },
    { title: 'Teknisyen hesabı açın', to: { name: 'UserList' }, link: 'Kullanıcılar',
      text: 'Her teknisyene bir kullanıcı adı ve şifre verin. Bu hesapla hem panele hem FenixRemote uygulamasına giriş yapılır.' },
    { title: 'Teknisyen bilgisayarına uygulamayı kurun', to: { name: 'Downloads' }, link: 'İndirmeler',
      text: 'İndirmeler sayfasından Windows veya Mac kurulumunu indirin. Uygulamada Ayarlar → Hesap → Giriş yap ile panel kullanıcınızla girin; destek verdiğiniz müşteriler adres defterinize "Destek" etiketiyle düşer.' },
    { title: 'Müşteri bilgisayarına FenixRemote kurun',
      text: 'Kurulumdan sonra bilgisayar sunucumuza kendiliğinden bağlanır ve bir ID numarasıyla cihaz listesine düşer.' },
    { title: 'Cihazı adres defterine ekleyin', to: { name: 'Peer' }, link: 'Tüm cihazlar',
      text: 'Tüm cihazlar sayfasında cihazı seçip "Adres defterine ekle" deyin ve "ABC Muhasebe – Kasa PC" gibi anlaşılır bir ad verin. İsterseniz cihazları müşteriye göre Cihaz gruplarına ayırın.' },
    { title: 'Teknisyen uygulamadan bağlansın',
      text: 'Teknisyen kendi bilgisayarında FenixRemote uygulamasını açıp panel hesabıyla giriş yapar. Adres defterindeki cihazlar listede görünür; tıklayınca bağlantı kurulur.' },
    { title: 'Kayıtları takip edin', to: { name: 'AuditConn' }, link: 'Bağlantı kayıtları',
      text: 'Kim, hangi cihaza, ne zaman bağlandı; hangi dosyalar aktarıldı; panele kim giriş yaptı — hepsi Kayıtlar bölümündedir.' },
  ]
  const userSteps = [
    { title: 'FenixRemote uygulamasını kurun',
      text: 'Uygulamayı kendi bilgisayarınıza kurun.' },
    { title: 'Uygulamada giriş yapın',
      text: 'Bu panelde kullandığınız kullanıcı adı ve şifreyle uygulamada oturum açın.' },
    { title: 'Bağlanmak istediğiniz cihazı seçin', to: { name: 'MyAddressBookList' }, link: 'Bağlantılarım',
      text: 'Size tanımlanan cihazlar uygulamada ve Bağlantılarım sayfasında görünür. Cihaza tıklayınca bağlantı kurulur.' },
  ]
  const visibleSteps = computed(() => (isAdmin.value ? adminSteps : userSteps)
    .filter(s => !s.to || names.value.has(s.to.name)))

  const sections = computed(() => navSections
    .map(s => ({ ...s, items: s.items.filter(i => names.value.has(i.name) && i.name !== 'Guide') }))
    .filter(s => s.items.length))
</script>

<style lang="scss" scoped>
.guide { display: grid; gap: 12px; max-width: 980px; }
h2 { margin: 0 0 12px; font-size: 16px; font-weight: 600; color: var(--fx-text); }
h3 { margin: 0 0 4px; font-size: 14px; font-weight: 600; color: var(--fx-text); }
p { margin: 0; color: var(--fx-text); line-height: 1.6; }
.intro p { font-size: 14.5px; }
.steps {
  list-style: none; margin: 0; padding: 0; display: grid; gap: 14px;
  li { display: flex; gap: 12px; align-items: flex-start; }
  p { color: var(--fx-muted); font-size: 13.5px; }
}
.num {
  flex: none; width: 26px; height: 26px; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--fx-accent); color: #fff; font-size: 13px; font-weight: 700;
}
.go { display: inline-block; margin-top: 4px; font-size: 13px; color: var(--fx-accent); text-decoration: none; &:hover { text-decoration: underline; } }
.map {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px 28px;
  h3 { font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: var(--fx-muted); margin-bottom: 6px; }
  dl { margin: 0; }
  dt { margin-top: 8px; font-size: 14px; font-weight: 600; a { color: var(--fx-text); text-decoration: none; &:hover { color: var(--fx-accent); } } }
  dd { margin: 2px 0 0; color: var(--fx-muted); font-size: 13px; line-height: 1.5; }
}
.later { margin: 0; padding-left: 18px; line-height: 1.9; color: var(--fx-text); font-size: 13.5px; }
</style>
