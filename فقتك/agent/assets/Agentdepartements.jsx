import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { MdCorporateFare } from "react-icons/md";
import { agentAPI } from "../../../services/api";
import {
  LoadingSpinner, EmptyState,
  PageHeader, SearchBar,
} from "./assetsHelpers";

export default function AgentDepartements() {
  const { t } = useTranslation();
  
  const [departements, setDepartements] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState("");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await agentAPI.getDepartements();
      setDepartements(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = search
    ? departements.filter(d =>
        ["nom", "description"].some(f =>
          d[f]?.toString().toLowerCase().includes(search.toLowerCase())
        )
      )
    : departements;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <PageHeader
          subtitle={t("pages.agentdepartements.liste_des_departements")}
          onRefresh={fetchData}
        />
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <SearchBar value={search} onChange={setSearch} />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        {loading ? (
          <LoadingSpinner />
        ) : filtered.length === 0 ? (
          <EmptyState icon={<MdCorporateFare />} title={t("ui.empty.departments")} subtitle="" />
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: "14px",
          }}>
            {filtered.map((dep, i) => (
              <motion.div
                key={dep.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                style={{
                  background: "linear-gradient(145deg, #ffffff, #f4faf7)",
                  border: "1px solid rgba(14,159,110,0.15)",
                  borderRadius: "14px", padding: "20px",
                  boxShadow: "0 2px 8px rgba(14,159,110,0.05)",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.border = "1px solid rgba(14,159,110,0.35)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 6px 20px rgba(14,159,110,0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.border = "1px solid rgba(14,159,110,0.15)";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(14,159,110,0.05)";
                }}
              >
                <div style={{
                  width: "40px", height: "40px", borderRadius: "10px",
                  background: "rgba(14,159,110,0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "20px", marginBottom: "12px",
                }}>
                  <MdCorporateFare style={{ fontSize: "22px", color: "#0e9f6e" }} />
                </div>
                <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3c2e", marginBottom: "6px" }}>
                  {dep.nom}
                </h3>
                <p style={{ fontSize: "13px", color: "#2d6a4f", lineHeight: "1.5" }}>
                  {dep.description || "Aucune description"}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}