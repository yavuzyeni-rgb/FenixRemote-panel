#!/usr/bin/env python3
"""Liste sayfalarını FenixLog tablo düzenine çevirir (tekrar çalıştırılabilir, idempotent).

- Tablolarda dikey çizgi (border) kaldırılır, hücreler sola hizalanır
- İşlemler sütunu: düğmeler küçük link düğmeye döner, genişlik düğme sayısına göre hesaplanır
- Araç çubuğu: "Ekle" birincil (dolu kırmızı), "Filtrele" nötr, toplu silme tehlike stili

Kullanım: python3 tools/fenixify_tables.py   (panel/ klasöründen)
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1] / "src" / "views"

ACTIONS_OPEN = re.compile(r"<el-table-column(?P<attrs>[^>]*T\('Actions'\)[^>]*)>")


def fix_actions(text: str) -> str:
    out, pos = [], 0
    for m in ACTIONS_OPEN.finditer(text):
        end = text.find("</el-table-column>", m.end())
        if end == -1:
            continue
        body = text[m.end():end]
        n_buttons = len(re.findall(r"<el-button\b", body))

        def to_link(bm):
            tag = bm.group(0)
            if " link" in tag or " text" in tag:
                return tag
            tag = re.sub(r'\s+type="(warning|success|info)"', "", tag)
            tag = re.sub(r'\s+size="[^"]*"', "", tag)
            return tag.replace("<el-button", '<el-button link size="small"', 1)

        body = re.sub(r"<el-button\b[^>]*>", to_link, body)
        attrs = m.group("attrs")
        attrs = re.sub(r'\s+align="center"', "", attrs)
        attrs = re.sub(r'\s+width="\d+"', "", attrs)
        attrs = re.sub(r'\s+min-width="\d+"', "", attrs)
        width = max(110, min(420, 24 + n_buttons * 86))
        if 'class-name="table-actions"' not in attrs:
            attrs += ' class-name="table-actions"'
        if "fixed=" not in attrs:
            attrs += ' fixed="right"'
        attrs += f' min-width="{width}"'
        out.append(text[pos:m.start()])
        out.append(f"<el-table-column{attrs}>" + body)
        pos = end
    out.append(text[pos:])
    return "".join(out)


def fix_file(p: pathlib.Path) -> bool:
    t0 = t = p.read_text()
    # tablolar: dikey çizgi yok
    t = re.sub(r"(<el-table\b[^>]*?)\s+border(?=[\s>/])", r"\1", t)
    t = fix_actions(t)
    # ID sütunu dar
    t = re.sub(r'<el-table-column prop="id" label="ID"(?![^>]*width)', '<el-table-column prop="id" label="ID" width="70"', t)
    # tarih sütunları ve genişliği belirtilmemiş sütunlar: başlık kesilmesin
    t = re.sub(r'(<el-table-column\b(?=[^>]*prop="(?:created_at|updated_at|last_online_time|close_time|expired_at|login_time)")(?![^>]*width)[^>]*?)(\s*/?>)', r'\1 min-width="160"\2', t)
    t = re.sub(r'(<el-table-column\b(?![^>]*(?:width|type=|T\(.Actions.\)))[^>]*?)(\s*/?>)', r'\1 min-width="120"\2', t)
    # sütunlar: sola hizalı (FenixLog)
    t = re.sub(r'(<el-table-column\b[^>]*?)\s+align="center"', r"\1", t)
    # araç çubuğu
    t = re.sub(r'<el-button type="danger" @click="toAdd"', '<el-button type="primary" @click="toAdd"', t)
    t = re.sub(r'<el-button type="primary" @click="handlerQuery"', '<el-button @click="handlerQuery" :icon="Search"', t)
    if ':icon="Search"' in t and not re.search(r"import \{[^}]*\bSearch\b[^}]*\} from '@element-plus/icons", t):
        if "<script setup>" in t:
            t = t.replace("<script setup>", "<script setup>\n  import { Search } from '@element-plus/icons'", 1)
        else:
            t = t.replace(' :icon="Search"', "")
    if t != t0:
        p.write_text(t)
        return True
    return False


if __name__ == "__main__":
    changed = [str(p.relative_to(ROOT)) for p in sorted(ROOT.rglob("*.vue")) if fix_file(p)]
    print(f"{len(changed)} dosya değişti:")
    for c in changed:
        print("  ", c)
