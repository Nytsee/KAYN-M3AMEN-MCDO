"""Convertit le planning des animations (xlsx) en site/data/dates.json, organisé par semaine (s1 à s7).

Usage, depuis la racine du projet :
    python3 sources/dates/planning_to_json.py

Nécessite openpyxl (outil de préparation des données, pas une dépendance du site).

Lecture du fichier :
- ligne 8 : jour de la semaine abrégé, ligne 9 : date, colonnes E à R ;
- colonne C : ville (cellule fusionnée sur plusieurs sites), colonne D : site ;
- ligne 7 : semaine (S1 à S7, en-têtes fusionnés sur les jours de la semaine) ;
- chaque cellule donne le type d'animation, 4 types en tout :
  toute cellule « C + numéro » (C1, C2… C6, quel que soit le texte qui suit) = Live band,
  « DJ » / « DJ LOCAL » = DJ, « Karaoké » = Karaoké, « AHWACH » = Ahwach.
Ajout hors planning : « Activités et animations pour enfants » (type enfants) chaque mercredi,
samedi et dimanche de la semaine calendaire (lundi à dimanche) de chaque semaine S1…S7,
dans les restaurants de ENFANTS (voir add_enfants).
Les dates de janvier sont saisies en 2026 dans le fichier : elles sont mises en 2027,
et le script vérifie que chaque date tombe bien le jour indiqué en ligne 8.
"""
import datetime
import json
import re
import sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'sources' / 'dates' / 'Planning Animations musicale Jamal.xlsx'
OUT = ROOT / 'site' / 'data' / 'dates.json'

# Ville telle qu'écrite dans le fichier -> (id, nom affiché)
VILLES = {
    'Tanger': ('tanger', 'Tanger'), 'Tetouan': ('tetouan', 'Tétouan'), 'Nador': ('nador', 'Nador'),
    'Berkan': ('berkane', 'Berkane'), 'Oujda': ('oujda', 'Oujda'), 'Fes': ('fes', 'Fès'),
    'Meknes': ('meknes', 'Meknès'), 'Kenitra': ('kenitra', 'Kénitra'),
    'Rabat & Sale': ('rabat-sale', 'Rabat & Salé'), 'Mohemadia': ('mohammedia', 'Mohammédia'),
    'CASA': ('casablanca', 'Casablanca'), 'El Jadida': ('el-jadida', 'El Jadida'), 'Safi': ('safi', 'Safi'),
    'Marrakech': ('marrakech', 'Marrakech'), 'Agadir': ('agadir', 'Agadir'),
    'Ouarzazate': ('ouarzazate', 'Ouarzazate'), 'Laayoun': ('laayoune', 'Laâyoune'),
}
# Site tel qu'écrit dans le fichier -> nom affiché
SITES = {
    'Tetouan': 'Tétouan', 'Berkan': 'Berkane', 'Fes': 'Fès', 'Meknes': 'Meknès', 'Kenitra': 'Kénitra',
    'Sale': 'Salé', 'Mohemadia': 'Mohammédia', 'Ain Diab': 'Aïn Diab', 'Laayoun': 'Laâyoune',
}
TYPES = {'live': 'Live band', 'dj': 'DJ', 'karaoke': 'Karaoké', 'ahwach': 'Ahwach',
         'enfants': 'Activités et animations pour enfants'}
# Restaurants avec animations enfants (mercredi, samedi, dimanche) : (id de ville, site affiché)
ENFANTS = [
    ('tanger', 'Tanger Plage'), ('berkane', 'Berkane'), ('rabat-sale', 'Salé'), ('rabat-sale', 'Hay Riad'),
    ('casablanca', 'Corniche'), ('casablanca', 'Aïn Diab'), ('safi', 'Safi'), ('marrakech', 'Marrakech Drive'),
    ('agadir', 'Agadir Drive'), ('ouarzazate', 'Ouarzazate'),
]
JOURS_ENFANTS = (2, 5, 6)  # mercredi, samedi, dimanche
ABR = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di']
JOURS = {'lu': 0, 'ma': 1, 'me': 2, 'je': 3, 've': 4, 'sa': 5, 'di': 6}
COLS = range(5, 19)  # E à R


def parse_cell(raw):
    head = raw.strip().split('\n')[0].strip().upper()
    if re.match(r'^C\d', head):
        return 'live'
    if head in ('DJ', 'DJ LOCAL'):
        return 'dj'
    if head.startswith('KARAOK'):
        return 'karaoke'
    if head == 'AHWACH':
        return 'ahwach'
    sys.exit('Cellule non reconnue : %r' % raw)


def add_enfants(data):
    """Ajoute les animations enfants à data (semaines déjà construites). Renvoie le nombre ajouté."""
    villes = {v['id']: v for v in data['villes']}
    n = 0
    for sem in data['semaines'].values():
        lundi = datetime.date.fromisoformat(sem['jours'][0]['date'])
        lundi -= datetime.timedelta(days=lundi.weekday())
        par_date = {j['date']: j for j in sem['jours']}
        for wd in JOURS_ENFANTS:
            d = (lundi + datetime.timedelta(days=wd)).isoformat()
            j = par_date.get(d)
            if j is None:
                j = par_date[d] = {'date': d, 'jour': ABR[wd], 'animations': []}
                sem['jours'].append(j)
            for vid, site in ENFANTS:
                if vid not in villes:
                    sys.exit('Ville inconnue dans ENFANTS : %r' % vid)
                if site not in villes[vid]['sites']:
                    villes[vid]['sites'].append(site)
                if not any(a['ville'] == vid and a['site'] == site and a['type'] == 'enfants' for a in j['animations']):
                    j['animations'].append({'ville': vid, 'site': site, 'type': 'enfants'})
                    n += 1
        sem['jours'].sort(key=lambda j: j['date'])
        sem['du'], sem['au'] = sem['jours'][0]['date'], sem['jours'][-1]['date']
    return n


def main():
    ws = openpyxl.load_workbook(SRC).active

    # Semaines (S1…S7) : en-têtes fusionnés sur la ligne 7
    semaine, sem = {}, None
    for c in COLS:
        v = ws.cell(7, c).value
        if v:
            sem = v.strip()
        semaine[c] = sem

    dates, jours = {}, {}
    for c in COLS:
        d = ws.cell(9, c).value.date()
        if d.month == 1 and d.year == 2026:
            d = d.replace(year=2027)
        jour = ws.cell(8, c).value.strip().lower()
        if d.weekday() != JOURS[jour]:
            sys.exit('Date %s : ne tombe pas un %r' % (d, jour))
        dates[c] = d.isoformat()
        jours[c] = jour.capitalize()

    # semaines : { "s1": { "du", "au", "jours": [ { "date", "jour", "animations": [...] } ] }, ... }
    semaines = {}
    for c in COLS:
        sem = semaines.setdefault(semaine[c].lower(), {'du': dates[c], 'au': dates[c], 'jours': []})
        sem['au'] = dates[c]
        sem['jours'].append({'date': dates[c], 'jour': jours[c], 'animations': [], '_col': c})

    villes, ville, n = [], None, 0
    for r in range(10, ws.max_row + 1):
        site = ws.cell(r, 4).value
        if not site:
            continue
        if ws.cell(r, 3).value:
            nom_brut = ws.cell(r, 3).value.strip()
            if nom_brut not in VILLES:
                sys.exit('Ville inconnue : %r (à ajouter dans VILLES)' % nom_brut)
            vid, vnom = VILLES[nom_brut]
            ville = {'id': vid, 'nom': vnom, 'sites': []}
            villes.append(ville)
        site = SITES.get(site.strip(), site.strip())
        ville['sites'].append(site)
        for sem in semaines.values():
            for j in sem['jours']:
                raw = ws.cell(r, j['_col']).value
                if raw:
                    j['animations'].append({'ville': ville['id'], 'site': site, 'type': parse_cell(raw)})
                    n += 1
    for sem in semaines.values():
        for j in sem['jours']:
            del j['_col']

    data = {
        'source': SRC.name,
        'genere_le': datetime.date.today().isoformat(),
        'types': TYPES,
        'villes': villes,
        'semaines': semaines,
    }
    n += add_enfants(data)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('%d animations, %d semaines, %d villes -> %s' % (n, len(semaines), len(villes), OUT.relative_to(ROOT)))


if __name__ == '__main__':
    main()
