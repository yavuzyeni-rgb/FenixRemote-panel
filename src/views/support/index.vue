<template>
  <div class="support">
    <el-card shadow="never" class="new">
      <div class="new-row">
        <div class="new-text">
          <h2>Yeni destek oturumu</h2>
          <p>Kod oluşturun ve müşteriye söyleyin. Müşteri <strong>{{ portalHost }}</strong> adresinde kodu girip
            küçük bir dosya indirir; dosyayı çalıştırınca aşağıdaki listede belirir.</p>
        </div>
        <form class="new-form" @submit.prevent="create">
          <el-input v-model="note" maxlength="120" placeholder="Müşteri / not (isteğe bağlı)" :disabled="creating"
                    aria-label="Müşteri veya not"/>
          <el-button type="primary" native-type="submit" :loading="creating">Kod oluştur</el-button>
        </form>
      </div>

      <div v-if="fresh" class="fresh" role="status">
        <div>
          <span class="fresh-label">Destek kodu</span>
          <span class="fresh-code">{{ spaced(fresh.code) }}</span>
          <span class="fresh-exp">{{ Math.round((fresh.expires_at - fresh.created_at) / 60) }} dakika geçerli</span>
        </div>
        <div class="fresh-say">
          <p>Müşteriye şunu söyleyin:</p>
          <blockquote>“<strong>{{ portalHost }}</strong> adresine girin ve <strong>{{ spaced(fresh.code) }}</strong> kodunu yazın.”</blockquote>
          <div class="fresh-actions">
            <el-button size="small" type="primary" plain @click="openMail(fresh)">E-posta ile gönder</el-button>
            <el-button size="small" @click="copy(portalUrl)">Portal adresini kopyala</el-button>
            <el-button size="small" @click="copy(directUrl(fresh.code))">Doğrudan indirme linkini kopyala</el-button>
          </div>
        </div>
      </div>
    </el-card>

    <el-card shadow="never">
      <header class="list-head">
        <h2>Oturumlar <small>son 24 saat</small></h2>
        <el-button size="small" :icon="Refresh" @click="load" :loading="loading">Yenile</el-button>
      </header>
      <el-table :data="sessions" v-loading="loading && !sessions.length" empty-text="Henüz destek oturumu yok">
        <el-table-column label="Durum" min-width="170">
          <template #default="{ row }">
            <span class="pill" :class="stateOf(row).tone">{{ stateOf(row).text }}</span>
          </template>
        </el-table-column>
        <el-table-column label="Kod" min-width="110">
          <template #default="{ row }"><span class="mono">{{ spaced(row.code) }}</span></template>
        </el-table-column>
        <el-table-column prop="note" label="Müşteri / not" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.note || '—' }}
            <span v-if="row.emailed_to" class="sub">E-posta: {{ row.emailed_to }} · {{ timeAgo(row.emailed_at * 1000) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="Cihaz" min-width="200">
          <template #default="{ row }">
            <template v-if="row.peer_id">
              <span class="mono">{{ row.peer_id }}</span>
              <span class="sub">{{ row.hostname }} · {{ osName(row.os) }}</span>
            </template>
            <span v-else class="sub">Müşterinin dosyayı açması bekleniyor</span>
          </template>
        </el-table-column>
        <el-table-column v-if="isAdmin" prop="created_by" label="Teknisyen" min-width="110"/>
        <el-table-column label="Oluşturulma" min-width="120">
          <template #default="{ row }">{{ timeAgo(row.created_at * 1000) }}</template>
        </el-table-column>
        <el-table-column label="İşlemler" class-name="table-actions" fixed="right" min-width="230">
          <template #default="{ row }">
            <el-button v-if="row.peer_id && row.status !== 'closed'" link size="small" type="primary"
                       @click="connect(row)">Bağlan</el-button>
            <el-button v-if="row.status === 'waiting'" link size="small" @click="openMail(row)">E-posta</el-button>
            <el-button v-if="row.peer_id" link size="small" @click="copy(row.peer_id)">ID kopyala</el-button>
            <el-button v-if="row.status !== 'closed'" link size="small" type="danger" @click="close(row)">Kapat</el-button>
          </template>
        </el-table-column>
      </el-table>
      <p class="hint">“Bağlan” bilgisayarınızdaki FenixRemote uygulamasını açar. Müşteri ekranında çıkan onayı kabul edince bağlantı kurulur.</p>
    </el-card>

    <el-dialog v-model="mail.open" :title="`Destek kodunu e-postayla gönder · ${spaced(mail.code)}`" width="720px"
               class="mail-dialog" destroy-on-close>
      <el-alert v-if="mail.configured === false" type="warning" :closable="false" show-icon
                title="E-posta gönderimi henüz ayarlanmadı">
        <template #default>
          <template v-if="isAdmin">SMTP bilgilerini <router-link to="/serverCmd?tab=mail" @click="mail.open = false">Sunucu yönetimi → E-posta (SMTP)</router-link> bölümünden girin.</template>
          <template v-else>Bir yöneticinin SMTP ayarlarını girmesi gerekiyor.</template>
          Şimdilik önizlemeyi görebilirsiniz.
        </template>
      </el-alert>
      <form class="mail-form" @submit.prevent="sendMail">
        <label>
          <span>Müşterinin e-posta adresi</span>
          <el-input v-model="mail.to" type="email" placeholder="ornek@firma.com" autocomplete="email" ref="mailTo"/>
        </label>
        <label>
          <span>Hitap (isteğe bağlı)</span>
          <el-input v-model="mail.name" maxlength="80" placeholder="Ahmet Bey" @change="loadPreview"/>
        </label>
      </form>
      <p class="mail-meta" v-if="mail.subject"><strong>Konu:</strong> {{ mail.subject }}<template v-if="mail.from"> · <strong>Gönderen:</strong> {{ mail.from }}</template></p>
      <iframe class="mail-preview" :srcdoc="mail.html" title="E-posta önizlemesi" sandbox=""></iframe>
      <template #footer>
        <el-button @click="mail.open = false">Vazgeç</el-button>
        <el-button type="primary" :loading="mail.sending" :disabled="mail.configured === false" @click="sendMail">Gönder</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { Refresh } from '@element-plus/icons'
  import { getToken } from '@/utils/auth'
  import { timeAgo } from '@/utils/time'

  const sessions = ref([])
  const loading = ref(false)
  const creating = ref(false)
  const note = ref('')
  const fresh = ref(null)
  const isAdmin = ref(false)
  let timer = null
  const mailTo = ref(null)
  const mail = ref({ open: false, code: '', to: '', name: '', subject: '', html: '', from: '', configured: null, sending: false })

  const portalHost = computed(() => `${location.host}/destek`)
  const portalUrl = computed(() => `${location.origin}/destek/`)
  const directUrl = code => `${location.origin}/d/${code}`
  const spaced = c => c ? `${c.slice(0, 3)} ${c.slice(3)}` : ''
  const osName = os => ({ windows: 'Windows', macos: 'macOS', linux: 'Linux' }[os] || os || '')

  async function api (path, opts = {}) {
    const r = await fetch(`/fx${path}`, {
      ...opts,
      headers: { 'api-token': getToken() || '', 'Content-Type': 'application/json', ...(opts.headers || {}) },
    })
    const j = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(j.error || `Hata (${r.status})`)
    return j
  }

  function stateOf (row) {
    if (row.status === 'closed') return { text: 'Kapandı', tone: 'off' }
    if (row.status === 'waiting') return { text: 'Müşteri bekleniyor', tone: 'wait' }
    return row.online ? { text: 'Müşteri hazır', tone: 'on' } : { text: 'Müşteri programı kapattı', tone: 'off' }
  }

  async function load () {
    loading.value = true
    try {
      const j = await api('/api/sessions')
      sessions.value = j.sessions
      isAdmin.value = !!j.user?.admin
    } catch (e) {
      ElMessage.error(e.message)
    } finally {
      loading.value = false
    }
  }

  async function create () {
    creating.value = true
    try {
      fresh.value = await api('/api/sessions', { method: 'POST', body: JSON.stringify({ note: note.value }) })
      note.value = ''
      await load()
    } catch (e) {
      ElMessage.error(e.message)
    } finally {
      creating.value = false
    }
  }

  async function close (row) {
    const ok = await ElMessageBox.confirm(`${spaced(row.code)} kodlu oturum kapatılsın mı? Müşteri bu kodla tekrar katılamaz.`,
      'Oturumu kapat', { confirmButtonText: 'Kapat', cancelButtonText: 'Vazgeç', type: 'warning' }).catch(() => false)
    if (!ok) return
    try {
      await api(`/api/sessions/${row.code}/close`, { method: 'POST' })
      if (fresh.value?.code === row.code) fresh.value = null
      await load()
    } catch (e) {
      ElMessage.error(e.message)
    }
  }

  async function openMail (row) {
    mail.value = { open: true, code: row.code, to: row.emailed_to || '', name: '', subject: '', html: '', from: '',
                   configured: mail.value.configured, sending: false }
    setTimeout(() => mailTo.value?.focus(), 50)
    api('/api/mail/status').then(s => { mail.value.configured = s.configured }).catch(() => {})
    loadPreview()
  }

  async function loadPreview () {
    try {
      const q = new URLSearchParams({ name: mail.value.name || '' })
      const j = await api(`/api/sessions/${mail.value.code}/mail-preview?${q}`)
      Object.assign(mail.value, { subject: j.subject, html: j.html, from: j.from })
    } catch (e) {
      ElMessage.error(e.message)
    }
  }

  async function sendMail () {
    const to = mail.value.to.trim()
    if (!/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(to)) return ElMessage.error('Geçerli bir e-posta adresi girin.')
    mail.value.sending = true
    try {
      await api(`/api/sessions/${mail.value.code}/email`, { method: 'POST', body: JSON.stringify({ to, name: mail.value.name }) })
      ElMessage.success(`E-posta gönderildi: ${to}`)
      mail.value.open = false
      await load()
    } catch (e) {
      ElMessage.error(e.message)
    } finally {
      mail.value.sending = false
    }
  }

  function connect (row) {
    window.location.href = `fenixremote://connection/new/${encodeURIComponent(row.peer_id)}`
  }

  async function copy (text) {
    try {
      await navigator.clipboard.writeText(text)
      ElMessage.success('Kopyalandı')
    } catch {
      ElMessage.error('Kopyalanamadı')
    }
  }

  onMounted(() => {
    load()
    timer = setInterval(() => { if (!document.hidden) load() }, 5000)
  })
  onBeforeUnmount(() => clearInterval(timer))
</script>

<style lang="scss" scoped>
.support { display: grid; gap: 12px; }
h2 { margin: 0; font-size: 16px; font-weight: 600; color: var(--fx-text); small { font-weight: 400; color: var(--fx-muted); font-size: 13px; margin-left: 6px; } }
.new-row { display: flex; gap: 20px; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; }
.new-text { flex: 1 1 360px; p { margin: 4px 0 0; color: var(--fx-muted); font-size: 13.5px; } }
.new-form { display: flex; gap: 8px; flex: 0 1 440px; .el-input { flex: 1; } }
.fresh {
  margin-top: 16px; padding: 16px; display: flex; gap: 28px; flex-wrap: wrap; align-items: center;
  border: 1px solid var(--fx-border); border-left: 3px solid var(--fx-accent); border-radius: 8px; background: var(--fx-bg);
  > div:first-child { display: flex; flex-direction: column; gap: 2px; }
}
.fresh-label { font-size: 12px; color: var(--fx-muted); }
.fresh-code { font: 700 34px/1.1 ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: .08em; color: var(--fx-text); }
.fresh-exp { font-size: 12px; color: var(--fx-muted); }
.fresh-say {
  flex: 1 1 320px;
  p { margin: 0; font-size: 12px; color: var(--fx-muted); }
  blockquote { margin: 4px 0 10px; font-size: 15px; color: var(--fx-text); }
}
.list-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; }
.sub { display: block; font-size: 12px; color: var(--fx-muted); }
.pill {
  display: inline-flex; align-items: center; gap: 6px; font-size: 13px;
  &::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
  &.on { color: var(--fx-ok); font-weight: 600; }
  &.wait { color: var(--fx-warn); }
  &.off { color: var(--fx-muted); }
}
.mail-form { display: grid; grid-template-columns: 1.4fr 1fr; gap: 12px; margin: 12px 0 8px;
  label { display: flex; flex-direction: column; gap: 4px; span { font-size: 12.5px; color: var(--fx-muted); } } }
.mail-meta { margin: 4px 0 8px; font-size: 13px; color: var(--fx-muted); strong { color: var(--fx-text); font-weight: 600; } }
.mail-preview { width: 100%; height: 440px; border: 1px solid var(--fx-border); border-radius: 8px; background: #f6f7f9; }
@media (max-width: 640px) { .mail-form { grid-template-columns: 1fr; } }
.hint { margin: 10px 0 0; font-size: 12.5px; color: var(--fx-muted); }
</style>
