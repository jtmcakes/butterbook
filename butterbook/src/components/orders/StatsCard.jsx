import { motion } from "framer-motion";

export default function StatsCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 hover:shadow-md transition-shadow duration-300">

      <div className="flex items-start justify-between">
        <div>
          <p className="text-stone-500 text-sm font-medium tracking-wide uppercase">
            {title}
          </p>
          <p className="text-3xl font-semibold text-stone-800 mt-2">{value}</p>
          {subtitle &&
          <p className="text-stone-400 text-sm mt-1">{subtitle}</p>
          }
        </div>
        <div className="bg-teal-500 p-3 rounded-xl">
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>);

}