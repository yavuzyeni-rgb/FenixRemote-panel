<template>
  <div class="dash">
    <section class="stats" aria-label="Özet">
      <router-link v-for="s in stats" :key="s.label" :to="s.to" class="stat">
        <span class="stat-label">{{ s.label }}</span>
        <span class="stat-value" :class="s.tone">{{ s.value ?? '–' }}</span>
        <span class="stat-hint">{{ s.hint }}</span>
      </router-link>
    </section>

    <router-link v-if="peerTotal === 0" :to="{ name: 'Guide' }" class="hint-bar">
      Henüz kayıtlı cihaz yok. Paneli nasıl kullanacağınızı adım adım görmek için <strong>Nasıl kullanılır?</strong> sayfasına göz atın →
    </router-link>
    <div class="grid">
      <el-card class="block" shadow="never">
        <header class="block-head">
          <h2>Son görülen cihazlar</h2>
          <router-link :to="{ name: isAdmin ? 'Peer' : 'MyPeer' }">Tümü</router-link>
        </header>
        <el-table :data="recentPeers" v-loading="loading" size="small" :empty-text="'Henüz cihaz yok'">
          <el-table-column label="Durum" width="110">
            <template #default="{ row }">
              <span class="pill" :class="isOnline(row) ? 'on' : 'off'">{{ isOnline(row) ? 'Çevrimiçi' : 'Çevrimdışı' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="id" label="ID" min-width="110"/>
          <el-table-column label="Bilgisayar" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">{{ row.alias || row.hostname || '-' }}</template>
          </el-table-column>
          <el-table-column prop="os" label="İşletim sistemi" min-width="140" show-overflow-tooltip/>
          <el-table-column label="Son görülme" min-width="120">
            <template #default="{ row }">{{ row.last_online_time ? timeAgo(row.last_online_time * 1000) : '-' }}</template>
          </el-table-column>
        </el-table>
      </el-card>

      <el-card v-if="isAdmin" class="block" shadow="never">
        <header class="block-head">
          <h2>Son uzak bağlantılar</h2>
          <router-link :to="{ name: 'AuditConn' }">Tümü</router-link>
        </header>
        <el-table :data="recentConns" v-loading="loading" size="small" :empty-text="'Henüz bağlantı yok'">
          <el-table-column label="Bağlanan" min-width="130" show-overflow-tooltip>
            <template #default="{ row }">{{ row.from_name || row.from_peer || '-' }}</template>
          </el-table-column>
          <el-table-column prop="peer_id" label="Hedef cihaz" min-width="110"/>
          <el-table-column prop="ip" label="IP" min-width="110"/>
          <el-table-column prop="created_at" label="Başlangıç" min-width="150"/>
        </el-table>
      </el-card>

      <el-card v-else class="block" shadow="never">
        <header class="block-head"><h2>Başlarken</h2></header>
        <ol class="steps">
          <li>FenixRemote uygulamasını bilgisayara kurun.</li>
          <li>Uygulamada bu paneldeki kullanıcı adınızla giriş yapın.</li>
          <li>Cihazlarınız "Cihazlarım" ve "Bağlantılarım" sayfalarında görünür.</li>
        </ol>
      </el-card>
    </div>
  </div>
</template>

<script setup>
  import { computed, onMounted, ref } from 'vue'
  import { useRouteStore } from '@/store/router'
  import { timeAgo } from '@/utils/time'
  import { list as peerList } from '@/api/peer'
  import { list as myPeerList } from '@/api/my/peer'
  import { list as userList } from '@/api/user'
  import { list as connList } from '@/api/audit'

  const ONLINE_SECONDS = 60
  const routeStore = useRouteStore()
  const names = computed(() => {
    const s = new Set()
    const walk = rs => rs.forEach(r => { if (r.name) s.add(r.name); if (r.children) walk(r.children) })
    walk(routeStore.routes)
    return s
  })
  const isAdmin = computed(() => names.value.has('Peer'))

  const loading = ref(true)
  const peers = ref([])
  const peerTotal = ref(null)
  const userTotal = ref(null)
  const connTotal = ref(null)
  const recentConns = ref([])

  const now = () => Math.floor(Date.now() / 1000)
  const isOnline = row => row.last_online_time && now() - row.last_online_time < ONLINE_SECONDS
  const onlineCount = computed(() => peerTotal.value === null ? null : peers.value.filter(isOnline).length)
  const recentPeers = computed(() => [...peers.value]
    .sort((a, b) => (b.last_online_time || 0) - (a.last_online_time || 0))
    .slice(0, 8))

  const stats = computed(() => {
    const devices = { name: isAdmin.value ? 'Peer' : 'MyPeer' }
    const s = [
      { label: 'Toplam cihaz', value: peerTotal.value, hint: 'Sunucuya kayıtlı', to: devices },
      { label: 'Şu an çevrimiçi', value: onlineCount.value, hint: 'Son 1 dakikada görülen', to: devices, tone: 'ok' },
    ]
    if (isAdmin.value) {
      s.push({ label: 'Kullanıcı', value: userTotal.value, hint: 'Teknisyen ve yönetici', to: { name: 'UserList' } })
      s.push({ label: 'Uzak bağlantı', value: connTotal.value, hint: 'Kayıtlı oturum sayısı', to: { name: 'AuditConn' } })
    }
    return s
  })

  const data = r => r && r.data ? r.data : { list: [], total: 0 }

  onMounted(async () => {
    loading.value = true
    if (isAdmin.value) {
      const [p, u, c] = await Promise.all([
        peerList({ page: 1, page_size: 1000 }).catch(() => null),
        userList({ page: 1, page_size: 1 }).catch(() => null),
        connList({ page: 1, page_size: 6 }).catch(() => null),
      ])
      peers.value = data(p).list || []
      peerTotal.value = data(p).total
      userTotal.value = data(u).total
      connTotal.value = data(c).total
      recentConns.value = data(c).list || []
    } else {
      const p = await myPeerList({ page: 1, page_size: 1000 }).catch(() => null)
      peers.value = data(p).list || []
      peerTotal.value = data(p).total
    }
    loading.value = false
  })
</script>

<style lang="scss" scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}
.stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px;
  background: var(--fx-panel);
  border: 1px solid var(--fx-border);
  border-radius: 8px;
  color: var(--fx-text);
  text-decoration: none;
  transition: border-color var(--fx-ease);
  &:hover { border-color: var(--fx-accent); }
  &:focus-visible { outline: 2px solid var(--fx-accent); outline-offset: 2px; }
}
.stat-label { font-size: 13px; color: var(--fx-muted); }
.stat-value {
  font-size: 28px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
  &.ok { color: var(--fx-ok); }
}
.stat-hint { font-size: 12px; color: var(--fx-muted); }

.hint-bar {
  display: block; margin-bottom: 12px; padding: 12px 16px;
  border: 1px solid var(--fx-border); border-left: 3px solid var(--fx-accent); border-radius: 8px;
  background: var(--fx-panel); color: var(--fx-text); font-size: 13.5px; text-decoration: none;
  &:hover { border-color: var(--fx-accent); }
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(420px, 1fr));
  gap: 12px;
}
.block-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 8px;
  h2 { margin: 0; font-size: 15px; font-weight: 600; color: var(--fx-text); }
  a { font-size: 13px; color: var(--fx-accent); text-decoration: none; &:hover { text-decoration: underline; } }
}
.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  &::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
  &.on { color: var(--fx-ok); }
  &.off { color: var(--fx-muted); }
}
.steps { margin: 0; padding-left: 18px; color: var(--fx-text); line-height: 1.9; font-size: 14px; }
</style>
