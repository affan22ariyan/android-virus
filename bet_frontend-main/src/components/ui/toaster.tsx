import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, variant, ...props }) {
        return (
          <Toast 
            key={id} 
            variant={variant} 
            {...props}
            style={{
              backgroundColor: variant === 'destructive' ? '#991b1b' : '#1f2937',
              borderColor: variant === 'destructive' ? '#dc2626' : '#4b5563',
              color: 'white'
            }}
          >
            <div className="grid gap-1">
              {title && (
                <ToastTitle 
                  className="text-white font-semibold" 
                  style={{ color: 'white' }}
                >
                  {title}
                </ToastTitle>
              )}
              {description && (
                <ToastDescription 
                  className="text-gray-200 opacity-90"
                  style={{ color: '#e5e7eb' }}
                >
                  {description}
                </ToastDescription>
              )}
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
