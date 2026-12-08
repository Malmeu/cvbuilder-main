import { T } from '@/app/components/Animated'
export default function VerifyPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <h1 className="text-2xl font-bold mb-4"><T>Vérifiez votre email</T></h1>
        <p className="text-base-content/70">
          <T>{"Un email de confirmation a été envoyé à votre adresse email. Veuillez cliquer sur le lien dans l'email pour activer votre compte."}</T>
        </p>
      </div>
    </main>
  )
}
