import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { MdLocationOn } from "react-icons/md";
import { agentAPI } from "../../../services/api";
import {
  InfoRow, LoadingSpinner, EmptyState,
  PageHeader, SearchBar,
} from "./assetsHelpers";

export default function AgentLocalisations() {
  const { t } = useTranslation();
  
  const [localisations, setLocalisations] = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [search,        setSearch]        = useState("");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await agentAPI.getLocalisations();
      setLocalisations(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = search
    ? localisations.filter(l =>
        ["batiment", "bureau", "etage"].some(f =>
          l[f]?.toString().toLowerCase().includes(search.toLowerCase())
        )
      )
    : localisations;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <PageHeader
          subtitle={t("pages.agentlocalisations.liste_des_localisations")}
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
          <EmptyState icon={<MdLocationOn />} title={t("ui.empty.locations")} subtitle="" />
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "14px",
          }}>
            {filtered.map((loc, i) => (
              <motion.div
                key={loc.id}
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
                  background: "rgba(217,119,6,0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "20px", marginBottom: "12px",
                }}>
                  <MdLocationOn style={{ fontSize: "22px", color: "#d97706" }} />
                </div>
                <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3c2e", marginBottom: "8px" }}>
                  {loc.batiment}
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  {loc.etage          && <InfoRow label={t("ui.labels.floor")}       value={loc.etage}          />}
                  {loc.bureau         && <InfoRow label={t("ui.labels.office")}      value={loc.bureau}         />}
                  {loc.departementNom && <InfoRow label={t("ui.labels.department")} value={loc.departementNom} />}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}