<template>
  <div class="downloads">
    <el-card shadow="never">
      <h2>Teknisyen kurulumu</h2>
      <p class="lead">Destek vereceğiniz bilgisayara FenixRemote'un tam sürümünü kurun. Kurulumdan sonra uygulamada
        <strong>Ayarlar → Hesap → Giriş yap</strong> ile panel kullanıcınızla giriş yapın; adres defteriniz ve
        destek verdiğiniz müşteriler orada görünür.</p>
      <p class="note">Müşteriye bu dosyaları göndermeyin. Müşteri için <router-link :to="{ name: 'SupportSessions' }">Destek
        oturumları</router-link> sayfasından kod oluşturun; müşteri sade destek dosyasını kendisi indirir.</p>

      <div v-if="error" class="state error" role="alert">{{ error }}
        <el-button size="small" @click="load">Tekrar dene</el-button></div>
      <div v-else-if="loading" class="state">Yükleniyor…</div>
      <div v-else class="grid">
        <section v-for="g in groups" :key="g.os" class="os" :class="{ mine: g.os === myOs }">
          <header>
            <h3>{{ g.title }}</h3>
            <span v-if="g.os === myOs" class="badge">Bu bilgisayar</span>
          </header>
          <p class="os-help">{{ g.help }}</p>
          <ul>
            <li v-for="f in g.files" :key="f.file">
              <div class="file">
                <span class="file-name">{{ f.label }}</span>
                <span class="file-meta">{{ f.file }} · {{ mb(f.size) }}</span>
              </div>
              <el-button :type="f.primary ? 'primary' : 'default'" tag="a" :href="f.url" download>İndir</el-button>
            </li>
          </ul>
        </section>
      </div>

      <footer v-if="manifest" class="meta">
        Sürüm <strong>{{ version }}</strong>
        <template v-if="manifest.published"> · {{ new Date(manifest.published).toLocaleString('tr-TR') }} tarihinde yayınlandı</template>
      </footer>
    </el-card>

    <el-card shadow="never">
      <h2>Dosyanın doğruluğunu kontrol etmek isterseniz</h2>
      <p class="lead">İndirilen dosyanın SHA-256 özeti aşağıdakiyle aynı olmalı.
        Windows: <code>Get-FileHash dosya.msi</code> · Mac: <code>shasum -a 256 dosya.dmg</code></p>
      <el-table :data="files" size="small">
        <el-table-column prop="file" label="Dosya" min-width="240"/>
        <el-table-column label="SHA-256" min-width="420">
          <template #default="{ row }"><span class="mono">{{ row.sha256 }}</span></template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
  import { computed, onMounted, ref } from 'vue'

  const manifest = ref(null)
  const loading = ref(true)
  const error = ref('')

  const ua = navigator.userAgent
  const myOs = /Macintosh|Mac OS X/.test(ua) ? 'macos' : /Windows/.test(ua) ? 'windows' : ''

  const LABELS = {
    'windows/msi': { label: 'Windows kurulum paketi (.msi)', primary: true },
    'windows/exe': { label: 'Windows kurulum programı (.exe)' },
    'macos/dmg/arm64': { label: 'Apple Silicon (M1, M2, M3, M4)', primary: true },
    'macos/dmg/x64': { label: 'Intel işlemcili Mac' },
  }
  const ORDER = Object.keys(LABELS)

  const files = computed(() => (manifest.value?.files || [])
    .map(f => {
      const key = f.os === 'macos' ? `${f.os}/${f.kind}/${f.arch}` : `${f.os}/${f.kind}`
      return { ...f, key, ...(LABELS[key] || { label: f.file }) }
    })
    .sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key)))

  const groups = computed(() => [
    { os: 'windows', title: 'Windows', help: 'Windows 10 ve 11 (64 bit). MSI paketi kurumsal dağıtım için de uygundur.' },
    { os: 'macos', title: 'macOS', help: 'Apple menüsü → Bu Mac Hakkında ekranında "Çip" yazıyorsa Apple Silicon, "İşlemci … Intel" yazıyorsa Intel sürümünü seçin. Dosya Apple tarafından onaylıdır.' },
  ].map(g => ({ ...g, files: files.value.filter(f => f.os === g.os) }))
    .filter(g => g.files.length)
    .sort((a, b) => (b.os === myOs) - (a.os === myOs)))

  const version = computed(() => files.value[0]?.version || '-')
  const mb = n => `${(n / 1048576).toFixed(1)} MB`

  async function load () {
    loading.value = true
    error.value = ''
    try {
      const r = await fetch('/indir/manifest.json', { cache: 'no-store' })
      if (!r.ok) throw new Error(String(r.status))
      manifest.value = await r.json()
    } catch (e) {
      error.value = 'Kurulum dosyalarının listesi alınamadı.'
    } finally {
      loading.value = false
    }
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
.downloads { display: grid; gap: 12px; }
h2 { margin: 0; font-size: 16px; font-weight: 600; color: var(--fx-text); }
.lead { margin: 6px 0 0; color: var(--fx-muted); font-size: 13.5px; max-width: 760px; strong { color: var(--fx-text); font-weight: 600; } }
.note { margin: 8px 0 0; font-size: 13px; color: var(--fx-muted); a { color: var(--fx-accent); } }
.state { margin-top: 16px; color: var(--fx-muted); font-size: 13.5px; display: flex; gap: 10px; align-items: center; &.error { color: var(--fx-danger, #c0392b); } }
.grid { margin-top: 16px; display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 12px; }
.os {
  border: 1px solid var(--fx-border); border-radius: 8px; padding: 14px 16px; background: var(--fx-bg);
  &.mine { border-left: 3px solid var(--fx-accent); }
  header { display: flex; align-items: center; gap: 8px; }
  h3 { margin: 0; font-size: 15px; font-weight: 600; color: var(--fx-text); }
  ul { list-style: none; margin: 10px 0 0; padding: 0; display: grid; gap: 8px; }
  li { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
}
.badge { font-size: 11.5px; padding: 1px 8px; border-radius: 10px; color: var(--fx-accent); border: 1px solid currentColor; }
.os-help { margin: 4px 0 0; font-size: 12.5px; color: var(--fx-muted); }
.file { display: flex; flex-direction: column; min-width: 0; }
.file-name { font-size: 14px; color: var(--fx-text); }
.file-meta { font-size: 12px; color: var(--fx-muted); overflow-wrap: anywhere; }
.meta { margin-top: 14px; font-size: 12.5px; color: var(--fx-muted); strong { color: var(--fx-text); font-weight: 600; } }
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; overflow-wrap: anywhere; }
code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12.5px; }
</style>
