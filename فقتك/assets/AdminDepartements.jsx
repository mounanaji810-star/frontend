// ─────────────────────────────────────────────
// AdminDepartements.jsx  (thème clair)
// ─────────────────────────────────────────────
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "framer-motion";
import { MdBusinessCenter } from "react-icons/md";
import { adminAPI } from "../../../services/api";
import {
FieldInput, ModalWrapper, ErrorBox, ModalButtons,
DataTable, PageHeader, SearchBar, TableCard, spinStyle,
} from "./assetsShared";

function DepartementModal({ item, onClose, onSave }) {
  const { t } = useTranslation();
  
const [form, setForm] = useState({
nom: item?.nom || "",
description: item?.description || "",
});
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");

const handleSubmit = async (e) => {
e.preventDefault();
if (!form.nom) { setError(t("pages.admindepartements.le_nom_est_obligatoire")); return; }
setLoading(true);
try {
if (item?.id) { await adminAPI.updateDepartement(item.id, form); }
else { await adminAPI.createDepartement(form); }
onSave();
} catch (err) { setError(err.response?.data?.message || "Erreur"); }
finally { setLoading(false); }
};

return (
<ModalWrapper onClose={onClose} title={item?.id ? "✏️ Modifier département" : "➕ Nouveau département"}>
{error && <ErrorBox message={error} />}
<form onSubmit={handleSubmit}>
<FieldInput label={t("ui.labels.name")} value={form.nom} onChange={(v) => setForm({ ...form, nom: v })} placeholder={t("pages.admindepartements.ex_direction_informatique")} />
<FieldInput label={t("ui.labels.description")} value={form.description} onChange={(v) => setForm({ ...form, description: v })} placeholder="Description" />
<ModalButtons onClose={onClose} loading={loading} label={item?.id ? "Modifier" : "Créer"} />
</form>
</ModalWrapper>
);
}

export default function AdminDepartements() {
  const { t } = useTranslation();
  
const [departements, setDepartements] = useState([]);
const [loading, setLoading] = useState(true);
const [search, setSearch] = useState("");
const [modal, setModal] = useState(false);
const [editItem, setEditItem] = useState(null);

useEffect(() => { fetchAll(); }, []);

const fetchAll = async () => {
setLoading(true);
try {
const res = await adminAPI.getAllDepartements();
setDepartements(res.data);
} catch (err) { console.error(err); }
finally { setLoading(false); }
};

const handleDelete = async (item) => {
if (!window.confirm("Supprimer ce département?")) return;
try { await adminAPI.deleteDepartement(item.id); fetchAll(); } catch (err) { console.error(err); }
};

const filtered = search
? departements.filter(d =>
["nom", "description"].some(f =>
d[f]?.toString().toLowerCase().includes(search.toLowerCase())
)
)
: departements;

const columns = [
{
key: "nom", label: "Nom", width: "2fr",
render: (v) => <span style={{ fontSize: "14px", fontWeight: "600", color: "#1a3c2e" }}>{v}</span>,
},
{ key: "description", label: "Description", width: "3fr" },
];

return (
<>
<style>{spinStyle}</style>
<PageHeader
subtitle={t("pages.admindepartements.gestion_des_unites_organisationnel")}
icon={MdBusinessCenter} accentColor="#60A5FA"
onAdd={() => { setEditItem(null); setModal(true); }}
onRefresh={fetchAll} addLabel="Ajouter Département"
/>
<SearchBar value={search} onChange={setSearch} placeholder={t("ui.search.byNameDesc")} />
<TableCard>
<DataTable
columns={columns} data={filtered} loading={loading}
onEdit={(item) => { setEditItem(item); setModal(true); }}
onDelete={handleDelete}
/>
</TableCard>
<AnimatePresence>
{modal && (
<DepartementModal
item={editItem}
onClose={() => { setModal(false); setEditItem(null); }}
onSave={() => { setModal(false); setEditItem(null); fetchAll(); }}
/>
)}
</AnimatePresence>
</>
);
}