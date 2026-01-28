import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Send, CheckCircle } from 'lucide-react';
import { useEffect } from 'react';

/**
 * @typedef {Object} Props
 * @property {{
 *   user: {
 *     id: number;
 *     name: string;
 *     email: string;
 *     role: string;
 *     isAdmin: boolean;
 *     isManager: boolean;
 *     canManageProjectTypes: boolean;
 *     canManageUsers: boolean;
 *     impersonatedBy: number | null;
 *     email_notifications_enabled: boolean;
 *   } | null;
 *   isImpersonating: boolean;
 * }} auth
 */

/**
 * @param {Props} props
 */
export default function Index({ auth }) {
    const { data, setData, post, processing, errors, reset, clearErrors, recentlySuccessful } =
        useForm({
            email: '',
        });
    const { flash } = usePage().props;

    useEffect(() => {
        return () => {
            reset();
        };
    }, []);

    /**
     * @param {import('react').FormEvent<HTMLFormElement>} e
     */
    const submit = (e) => {
        e.preventDefault();
        post(route('admin.mail-test.send'), {
            onSuccess: () => {
                reset();
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-foreground">Mail Test</h2>
            }
        >
            <Head title="Mail Test" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Mail className="h-5 w-5" />
                                    Test Mail Configuration
                                </CardTitle>
                                <CardDescription>
                                    Send a test email to verify that your mail configuration is
                                    working correctly.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {flash?.success && (
                                    <div className="mb-4 flex items-center gap-2 rounded-lg bg-green-50 p-4 text-sm text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                        <CheckCircle className="h-5 w-5 flex-shrink-0" />
                                        <p>{flash.success}</p>
                                    </div>
                                )}
                                {flash?.error && (
                                    <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
                                        <p>{flash.error}</p>
                                    </div>
                                )}
                                <form onSubmit={submit} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Recipient Email Address</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => {
                                                setData('email', e.target.value);
                                                clearErrors('email');
                                            }}
                                            placeholder="test@example.com"
                                            autoFocus
                                        />
                                        {errors.email && (
                                            <p className="text-sm text-destructive">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full sm:w-auto"
                                    >
                                        <Send className="mr-2 h-4 w-4" />
                                        Send Test Email
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Troubleshooting</CardTitle>
                                <CardDescription>
                                    Common issues and solutions for email configuration
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm text-muted-foreground">
                                <div>
                                    <strong className="text-foreground">Mail Settings:</strong>{' '}
                                    Check your .env file for MAIL_MAILER, MAIL_HOST, MAIL_PORT,
                                    MAIL_USERNAME, and MAIL_PASSWORD.
                                </div>
                                <div>
                                    <strong className="text-foreground">From Address:</strong>{' '}
                                    Ensure MAIL_FROM_ADDRESS and MAIL_FROM_NAME are set correctly.
                                </div>
                                <div>
                                    <strong className="text-foreground">Firewall:</strong> Verify
                                    that your server allows outbound connections on the mail server
                                    port.
                                </div>
                                <div>
                                    <strong className="text-foreground">SSL/TLS:</strong> Some mail
                                    providers require SSL or TLS encryption.
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
