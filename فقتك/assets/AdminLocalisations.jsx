// ─────────────────────────────────────────────
// AdminLocalisations.jsx
// Route: /admin/assets/localisations
// ─────────────────────────────────────────────
import { useState, useEffect } from   "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from   "framer-motion";
import { MdLocationOn } from   "react-icons/md";
import { adminAPI } from   "../../../services/api";
import {
FieldInput, ModalWrapper, ErrorBox, ModalButtons,
DataTable, PageHeader, SearchBar, TableCard, spinStyle,
} from   "./assetsShared";

// ── Localisation Modal ──────────────────────────
function LocalisationModal({ departements, onClose, onSave }) {
  const { t } = useTranslation();
const [form, setForm] = useState({
batiment:   "", etage:   "", bureau:   "", departementId:   "",
});
const [loading, setLoading] = useState(false);
const [error, setError] = useState(  "");

const resetForm = () => {
  
setForm({
batiment: "", etage: "", bureau: "", departementId: ""
});
};

const handleSubmit = async (e) => {
  e.preventDefault();

  if (!form.batiment?.trim()) {
    setError(t("pages.adminlocalisations.le_batiment_est_obligatoire"));
    return;
  }

  if (!form.departementId) {
    setError(t("pages.adminlocalisations.le_departement_est_obligatoire"));
    return;
  }

  setLoading(true);
  setError("");

  try {
    await adminAPI.createLocalisation({
      ...form,
      departementId: form.departementId ? Number(form.departementId) : ""
    });

    resetForm();
    onSave();
  } catch (err) {
    setError(err.response?.data?.message || "Erreur");
  } finally {
    setLoading(false);
  }
};

return (
<ModalWrapper onClose={onClose} title=" Nouvelle localisation">
{error && <ErrorBox message={error} />}
<form onSubmit={handleSubmit}>
  <FieldInput
    label={t("ui.labels.building")}
    value={form.batiment}
    onChange={(v) =>
      setForm(prev => ({ ...prev, batiment: v }))
    }
    placeholder={t("pages.adminlocalisations.batiment_a")}
  />

  <FieldInput
    label={t("ui.labels.floor")}
    value={form.etage}
    onChange={(v) =>
      setForm(prev => ({ ...prev, etage: v }))
    }
    placeholder={t("pages.adminlocalisations.2eme_etage")}
  />

  <FieldInput
    label={t("ui.labels.office")}
    value={form.bureau}
    onChange={(v) =>
      setForm(prev => ({ ...prev, bureau: v }))
    }
    placeholder={t("pages.adminlocalisations.bureau_204")}
  />

  <FieldInput
    label={t("ui.labels.department")}
    value={form.departementId}
    onChange={(v) =>
      setForm(prev => ({ ...prev, departementId: v }))
    }
    options={departements.map(d => ({
      value: d.id,
      label: d.nom
    }))}
  />

  <ModalButtons
    onClose={() => {
      resetForm();
      onClose();
    }}
    loading={loading}
    label={t("ui.actions.create")}
  />
</form>
</ModalWrapper>
);
}

// ── Main Page ───────────────────────────────────
export default function AdminLocalisations() {
  const { t } = useTranslation();
  
const [localisations, setLocalisations] = useState([]);
const [departements, setDepartements] = useState([]);
const [loading, setLoading] = useState(true);
const [search, setSearch] = useState(  "");
const [modal, setModal] = useState(false);

useEffect(() => { fetchAll(); }, []);

const fetchAll = async () => {
setLoading(true);
try {
const [locRes, depRes] = await Promise.all([
adminAPI.getAllLocalisations(),
adminAPI.getAllDepartements(),
]);

setLocalisations(locRes.data || []);
setDepartements(depRes.data || []);
} catch (err) { console.error(err); }
finally { setLoading(false); }
};

const handleDelete = async (item) => {
if (!window.confirm(  "Supprimer cette localisation?  ")) return;
try {
await adminAPI.deleteLocalisation(item.id);
setLocalisations(prev => prev.filter(l => l.id !== item.id));
} catch (err) {
console.error(err);
}
};

const filtered = search
? localisations.filter(l =>
["batiment", "bureau", "etage"].some(f =>
l[f]?.toString().toLowerCase().includes(search.toLowerCase())
)
)
: localisations;

const columns = [
{
key:   "batiment", label:   "Bâtiment", width:   "1.5fr",
render: (v) => <span style={{ fontSize:   "14px", fontWeight:   "600", color:   "#0f0f0f" }}>{v}</span>,
},
{ key:   "etage", label: "Étage", width: "1fr" },
{ key:   "bureau", label:   "Bureau", width:   "1fr" },
{ key:   "departementNom", label:   "Département", width:   "1.5fr" },
];

return (
<>
<style>{spinStyle}</style>

<PageHeader
subtitle=  "Gestion des emplacements physiques"
icon={MdLocationOn}
accentColor=  "#F87171"
onAdd={() => setModal(true)}
onRefresh={fetchAll}
addLabel=  "Ajouter Localisation"
/>

<SearchBar
value={search}
onChange={setSearch}
placeholder={t("ui.search.byBuilding")}
/>

<TableCard>
<DataTable
columns={columns}
data={filtered}
loading={loading}
onDelete={handleDelete}
/>
</TableCard>

<AnimatePresence>
{modal && (
<LocalisationModal
departements={departements}
onClose={() => setModal(false)}
onSave={() => {
setModal(false);
fetchAll();
}}
/>
)}
</AnimatePresence>

</>
);
}