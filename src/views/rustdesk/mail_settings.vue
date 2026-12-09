<template>
  <div class="mail-settings" v-loading="loading">
    <header class="head">
      <div>
        <h3>E-posta gönderimi (SMTP)</h3>
        <p>Destek oturumlarında müşteriye kodu e-postayla göndermek için kullanılır.</p>
      </div>
      <span class="state" :class="form.configured ? 'on' : 'off'">{{ form.configured ? 'Ayarlı' : 'Ayarlanmadı' }}</span>
    </header>

    <el-form label-position="top" class="grid" @submit.prevent="save">
      <el-form-item label="SMTP sunucusu" class="span2">
        <el-input v-model="form.host" placeholder="smtp.firma.com" autocomplete="off"/>
      </el-form-item>
      <el-form-item label="Port">
        <el-input-number v-model="form.port" :min="1" :max="65535" :controls="false" class="num"/>
      </el-form-item>
      <el-form-item label="Güvenlik">
        <el-select v-model="form.security" @change="suggestPort">
          <el-option label="STARTTLS (genelde 587)" value="starttls"/>
          <el-option label="SSL/TLS (genelde 465)" value="ssl"/>
          <el-option label="Yok (önerilmez)" value="none"/>
        </el-select>
      </el-form-item>
      <el-form-item label="Kullanıcı adı" class="span2">
        <el-input v-model="form.user" placeholder="destek@firma.com" autocomplete="off"/>
      </el-form-item>
      <el-form-item class="span2">
        <template #label>
          Şifre <span v-if="form.password_set && !clearPassword" class="muted">· kayıtlı, değiştirmek için yazın</span>
        </template>
        <el-input v-model="password" type="password" show-password autocomplete="new-password"
                  :placeholder="form.password_set && !clearPassword ? '••••••••' : 'SMTP şifresi'" :disabled="clearPassword"/>
        <el-checkbox v-if="form.password_set" v-model="clearPassword" size="small">Kayıtlı şifreyi sil</el-checkbox>
      </el-form-item>
      <el-form-item label="Gönderen" class="span2">
        <el-input v-model="form.from" placeholder="FenixRemote Destek <destek@firma.com>"/>
      </el-form-item>
      <el-form-item class="span2">
        <template #label>Yanıt adresi <span class="muted">· isteğe bağlı</span></template>
        <el-input v-model="form.reply_to" placeholder="Boşsa yanıtlar gönderen teknisyene gider"/>
      </el-form-item>
    </el-form>

    <div class="actions">
      <el-button type="primary" :loading="saving" @click="save">Kaydet</el-button>
      <div class="test">
        <el-input v-model="testTo" placeholder="Test alıcısı: siz@firma.com" class="test-input" @keyup.enter="test"/>
        <el-button :loading="testing" @click="test">Test e-postası gönder</el-button>
      </div>
    </div>
    <p class="hint">Test, kaydetmeden formdaki ayarlarla gönderir. Şifre sunucuda saklanır ve panelde tekrar gösterilmez.</p>
  </div>
</template>

<script setup>
  import { onMounted, ref } from 'vue'
  import { ElMessage } from 'element-plus'
  import { getToken } from '@/utils/auth'

  const loading = ref(false)
  const saving = ref(false)
  const testing = ref(false)
  const form = ref({ host: '', port: 587, security: 'starttls', user: '', from: '', reply_to: '', password_set: false, configured: false })
  const password = ref('')
  const clearPassword = ref(false)
  const testTo = ref('')

  async function api (path, opts = {}) {
    const r = await fetch(`/fx${path}`, {
      ...opts,
      headers: { 'api-token': getToken() || '', 'Content-Type': 'application/json' },
    })
    const j = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(j.error || `Hata (${r.status})`)
    return j
  }

  function payload () {
    return { ...form.value, password: password.value, clear_password: clearPassword.value }
  }

  function suggestPort (v) {
    if (v === 'ssl' && form.value.port === 587) form.value.port = 465
    if (v === 'starttls' && form.value.port === 465) form.value.port = 587
  }

  async function load () {
    loading.value = true
    try {
      form.value = await api('/api/admin/mail')
    } catch (e) {
      ElMessage.error(e.message)
    } finally {
      loading.value = false
    }
  }

  async function save () {
    saving.value = true
    try {
      form.value = await api('/api/admin/mail', { method: 'POST', body: JSON.stringify(payload()) })
      password.value = ''
      clearPassword.value = false
      ElMessage.success('E-posta ayarları kaydedildi')
    } catch (e) {
      ElMessage.error(e.message)
    } finally {
      saving.value = false
    }
  }

  async function test () {
    if (!/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(testTo.value.trim())) return ElMessage.error('Test için geçerli bir alıcı adresi girin.')
    testing.value = true
    try {
      await api('/api/admin/mail/test', { method: 'POST', body: JSON.stringify({ ...payload(), to: testTo.value.trim() }) })
      ElMessage.success(`Test e-postası gönderildi: ${testTo.value.trim()}`)
    } catch (e) {
      ElMessage({ type: 'error', message: e.message, duration: 8000 })
    } finally {
      testing.value = false
    }
  }

  onMounted(load)
</script>

<style scoped lang="scss">
.mail-settings { max-width: 760px; }
.head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 12px;
  h3 { margin: 0; font-size: 16px; font-weight: 600; color: var(--fx-text); }
  p { margin: 4px 0 0; font-size: 13px; color: var(--fx-muted); } }
.state { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; white-space: nowrap;
  &::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
  &.on { color: var(--fx-ok); font-weight: 600; } &.off { color: var(--fx-muted); } }
.grid { display: grid; grid-template-columns: repeat(4, 1fr); column-gap: 14px;
  .span2 { grid-column: span 2; } .el-select, .num { width: 100%; } }
.muted { color: var(--fx-muted); font-weight: 400; }
.actions { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 4px; }
.test { display: flex; gap: 8px; .test-input { width: 240px; } }
.hint { margin: 10px 0 0; font-size: 12.5px; color: var(--fx-muted); }
@media (max-width: 720px) { .grid { grid-template-columns: 1fr 1fr; } .grid .span2 { grid-column: span 2; } }
</style>
