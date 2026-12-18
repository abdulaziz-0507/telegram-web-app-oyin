import { motion } from 'motion/react'
import { Navigate, Route, Routes } from 'react-router-dom'

function Foundation() {
  return (
    <main className="foundation" aria-label="BIZBIR">
      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }}>
        <h1>BIZBIR</h1>
        <p>React foundation. v0.1 prototipi alohida saqlangan; ekranlar keyingi change request orqali ko‘chiriladi.</p>
      </motion.section>
    </main>
  )
}
export default function App() {
  return <Routes><Route path="/" element={<Foundation />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes>
}
