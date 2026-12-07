import { useCallback, useEffect, useState } from "react";
import { resumeApi } from "../services/api";

export default function useResumes() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(Number(localStorage.getItem("hg_resume")) || null);

  const reload = useCallback(async () => {
    try {
      const { data } = await resumeApi.list();
      setResumes(data);
      setSelectedId((cur) => (data.some((r) => r.id === cur) ? cur : data[0]?.id ?? null));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const select = (id) => {
    setSelectedId(id);
    localStorage.setItem("hg_resume", String(id));
  };
  const selected = resumes.find((r) => r.id === selectedId) || null;
  return { resumes, selected, selectedId, select, reload, loading };
}
