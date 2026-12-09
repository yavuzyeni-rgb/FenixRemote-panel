// FenixRemote menü yapısı. Rota adları (name) sunucunun yetki listesiyle eşleşir; değiştirmeyin.
// Kullanıcının erişimi olmayan öğeler ve boş bölümler otomatik gizlenir.

export const navSections = [
  {
    title: 'Genel',
    items: [
      { name: 'Dashboard', label: 'Genel bakış', icon: 'Odometer',
        desc: 'Cihazların, kullanıcıların ve son uzak bağlantıların özeti.' },
      { name: 'SupportSessions', label: 'Destek oturumları', icon: 'Headset',
        desc: 'Müşteriye destek kodu verin; müşteri kodu girip programı açınca burada belirir ve tek tıkla bağlanırsınız.' },
      { name: 'Downloads', label: 'İndirmeler', icon: 'Download',
        desc: 'Teknisyen bilgisayarları için FenixRemote kurulum dosyaları (Windows ve macOS).' },
      { name: 'Guide', label: 'Nasıl kullanılır?', icon: 'QuestionFilled',
        desc: 'Panelin ne işe yaradığı, günlük kullanım adımları ve her menünün açıklaması.' },
    ],
  },
  {
    title: 'Cihazlar',
    items: [
      { name: 'Peer', label: 'Tüm cihazlar', icon: 'Monitor',
        desc: 'FenixRemote kurulu ve sunucuya bağlanmış tüm bilgisayarlar. Çevrimiçi durumu, sürüm ve son IP buradan izlenir.' },
      { name: 'DeviceGroup', label: 'Cihaz grupları', icon: 'Files',
        desc: 'Cihazları müşteriye veya lokasyona göre gruplayın. Grup yetkileri hangi teknisyenin hangi cihazları göreceğini belirler.' },
    ],
  },
  {
    title: 'Adres defteri',
    items: [
      { name: 'UserAddressBook', label: 'Kayıtlı bağlantılar', icon: 'Notebook',
        desc: 'Teknisyenlerin FenixRemote uygulamasında gördüğü cihaz listesi. Her kayıt bir kullanıcının adres defterine aittir.' },
      { name: 'UserAddressBookName', label: 'Adres defterleri', icon: 'Collection',
        desc: 'Adres defterlerini oluşturun ve diğer kullanıcılarla okuma veya tam yetkiyle paylaşın.' },
      { name: 'UserTag', label: 'Etiketler', icon: 'CollectionTag',
        desc: 'Adres defterindeki cihazları sınıflandırmak için kullanılan renkli etiketler.' },
    ],
  },
  {
    title: 'Kullanıcılar ve erişim',
    items: [
      { name: 'UserList', label: 'Kullanıcılar', icon: 'User', also: ['UserAdd', 'UserEdit'],
        desc: 'Panele ve FenixRemote uygulamasına giriş yapan teknisyen ve yönetici hesapları.' },
      { name: 'UserGroup', label: 'Kullanıcı grupları', icon: 'UserFilled',
        desc: 'Kullanıcıları ekiplere ayırın. Paylaşımlı gruplarda üyeler birbirinin cihazlarını görebilir.' },
      { name: 'UserToken', label: 'Oturumlar', icon: 'Key',
        desc: 'Açık oturumlar ve erişim anahtarları. Şüpheli bir oturumu buradan sonlandırabilirsiniz.' },
      { name: 'Oauth', label: 'Tek oturum açma (SSO)', icon: 'Link',
        desc: 'Google, GitHub veya kurumsal OIDC sağlayıcısıyla giriş ayarları.' },
    ],
  },
  {
    title: 'Kayıtlar',
    items: [
      { name: 'AuditConn', label: 'Bağlantı kayıtları', icon: 'Tickets',
        desc: 'Kim, hangi cihaza, ne zaman bağlandı ve ne kadar sürdü.' },
      { name: 'AuditFile', label: 'Dosya transferleri', icon: 'Document',
        desc: 'Uzak bağlantılarda gönderilen ve alınan dosyaların kaydı.' },
      { name: 'LoginLog', label: 'Giriş kayıtları', icon: 'List',
        desc: 'Panele ve uygulamaya yapılan girişler: kullanıcı, IP ve cihaz bilgisiyle.' },
      { name: 'ShareRecord', label: 'Paylaşım linkleri', icon: 'Share',
        desc: 'Web istemciden oluşturulan geçici erişim linkleri. Süresi dolmamış linkleri buradan iptal edebilirsiniz.' },
    ],
  },
  {
    title: 'Sistem',
    items: [
      { name: 'ServerCmd', label: 'Sunucu yönetimi', icon: 'Tools',
        desc: 'E-posta (SMTP) ayarları ve ID/relay sunucusu ayarları.' },
    ],
  },
  {
    title: 'Hesabım',
    items: [
      { name: 'MyInfo', label: 'Profilim', icon: 'Avatar',
        desc: 'Hesap bilgileriniz, şifre değişikliği ve bağlı SSO hesapları.' },
      { name: 'MyPeer', label: 'Cihazlarım', icon: 'Monitor',
        desc: 'Kendi hesabınızla giriş yapılmış cihazlar.' },
      { name: 'MyAddressBookList', label: 'Bağlantılarım', icon: 'Notebook',
        desc: 'Kendi adres defterinizdeki cihazlar. FenixRemote uygulamasında bu liste görünür.' },
      { name: 'MyAddressBookCollection', label: 'Adres defterlerim', icon: 'Collection',
        desc: 'Size ait ve sizinle paylaşılan adres defterleri.' },
      { name: 'MyTagList', label: 'Etiketlerim', icon: 'CollectionTag',
        desc: 'Kendi adres defterinizde kullandığınız etiketler.' },
      { name: 'MyShareRecordList', label: 'Paylaşımlarım', icon: 'Share',
        desc: 'Sizin oluşturduğunuz geçici erişim linkleri.' },
      { name: 'MyLoginLog', label: 'Giriş geçmişim', icon: 'List',
        desc: 'Hesabınıza yapılan girişler.' },
    ],
  },
]

export function findNavItem (routeName) {
  for (const s of navSections) {
    for (const i of s.items) {
      if (i.name === routeName || i.also?.includes(routeName)) return i
    }
  }
  return null
}
