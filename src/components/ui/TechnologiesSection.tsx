import { 
  Fingerprint, 
  Radio, 
  Smartphone, 
  Activity, 
  Cpu, 
  ShieldCheck, 
  Database, 
  Code, 
  Wrench 
} from 'lucide-react'

export default function TechnologiesSection() {
  const technologies = [
    {
      title: "I. Control de Acceso y Biometría Inteligente",
      items: [
        {
          name: "Reconocimiento Biométrico Multimodal",
          desc: "Implementación de terminales de alta precisión para un control de personal rápido y sin contacto.",
          icon: <Fingerprint className="w-6 h-6 text-slate-900" />
        },
        {
          name: "Identificación Vehicular UHF",
          desc: "Integración de antenas de ultra alta frecuencia para un acceso vehicular fluido, seguro y automatizado.",
          icon: <Radio className="w-6 h-6 text-slate-900" />
        },
        {
          name: "Gestión Remota y Móvil",
          desc: "Controla, audita y administra los accesos de tus instalaciones desde tu smartphone en tiempo real.",
          icon: <Smartphone className="w-6 h-6 text-slate-900" />
        }
      ]
    },
    {
      title: "II. Automatización y Control Electromecánico",
      items: [
        {
          name: "Arranque y Parada Suave",
          desc: "Sistemas electromecánicos configurados para operar de forma silenciosa, prolongando la vida útil de tu infraestructura.",
          icon: <Activity className="w-6 h-6 text-slate-900" />
        },
        {
          name: "Lógica de Control Avanzada",
          desc: "Diagnóstico y programación de tableros de control industrial para operaciones de alta exigencia.",
          icon: <Cpu className="w-6 h-6 text-slate-900" />
        }
      ]
    },
    {
      title: "III. Seguridad y Transmisión de Datos",
      items: [
        {
          name: "Tecnología Anti-Clonación",
          desc: "Implementación de frecuencias encriptadas (Rolling Code) para garantizar la máxima seguridad residencial e industrial.",
          icon: <ShieldCheck className="w-6 h-6 text-slate-900" />
        },
        {
          name: "Sincronización de Datos en Tiempo Real",
          desc: "Comunicación estable y segura entre los puntos de acceso físicos y los servidores centrales.",
          icon: <Database className="w-6 h-6 text-slate-900" />
        }
      ]
    },
    {
      title: "IV. Software a Medida y Gestión de Activos",
      items: [
        {
          name: "Desarrollo de Software Integrado",
          desc: "No solo instalamos hardware; creamos aplicaciones y plataformas a medida que se comunican directamente con tus equipos.",
          icon: <Code className="w-6 h-6 text-slate-900" />
        },
        {
          name: "FixTrack Pro - Gestión de Mantenimiento",
          desc: "Plataformas propias para la trazabilidad, control de mantenimientos y gestión de activos, asegurando que tu inversión tecnológica nunca se detenga.",
          icon: <Wrench className="w-6 h-6 text-slate-900" />
        }
      ]
    }
  ]

  return (
    <section className="w-full bg-white py-20 px-4 md:px-8 border-t border-slate-100">
      <div className="max-w-7xl mx-auto">
        
        {/* Encabezado de la sección */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">
            Tecnología y Autoridad <span className="text-blue-600">TAELCO</span>
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto text-lg">
            Dominamos e integramos las soluciones más avanzadas del mercado para garantizar seguridad, eficiencia y control total.
          </p>
        </div>

        {/* Cuadrícula de Tecnologías */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {technologies.map((category, idx) => (
            <div key={idx} className="bg-slate-50 rounded-2xl p-6 md:p-8 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-200 pb-3">
                {category.title}
              </h3>
              
              <div className="space-y-6">
                {category.items.map((item, itemIdx) => (
                  <div key={itemIdx} className="flex gap-4 items-start">
                    {/* Ícono con fondo Cian Robótico (TAELCO) */}
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-[#82B2B8]/20 flex items-center justify-center">
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900 text-base mb-1">
                        {item.name}
                      </h4>
                      <p className="text-slate-600 text-sm leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}