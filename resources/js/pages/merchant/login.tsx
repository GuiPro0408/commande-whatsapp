import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { TextField, saveButton } from '@/components/merchant/fields';

export default function Login() {
    const form = useForm({ email: '', password: '', remember: true });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/gestion/connexion', { onError: () => form.reset('password') });
    };

    return (
        <>
            <Head title="Connexion" />
            <main className="mx-auto max-w-md px-5 pt-12 pb-10">
                <h1 className="font-sign text-5xl leading-none tracking-[-0.04em] [text-shadow:3px_3px_0_#fff]">Gestion</h1>
                <p className="mt-4 text-lg leading-snug">L’espace du commerçant : produits, photos, horaires et livraison.</p>
                <form onSubmit={submit} className="mt-8 space-y-5">
                    <TextField
                        id="email"
                        type="email"
                        label="E-mail"
                        autoComplete="username"
                        required
                        value={form.data.email}
                        onChange={(event) => form.setData('email', event.target.value)}
                        error={form.errors.email}
                    />
                    <TextField
                        id="password"
                        type="password"
                        label="Mot de passe"
                        autoComplete="current-password"
                        required
                        value={form.data.password}
                        onChange={(event) => form.setData('password', event.target.value)}
                        error={form.errors.password}
                    />
                    <label className="flex min-h-12 cursor-pointer items-center gap-3 text-lg font-bold">
                        <input type="checkbox" checked={form.data.remember} onChange={(event) => form.setData('remember', event.target.checked)} className="size-7 accent-petrol" />
                        Rester connecté sur cet appareil
                    </label>
                    <button type="submit" aria-disabled={form.processing} className={saveButton}>
                        Se connecter
                    </button>
                </form>
            </main>
        </>
    );
}
