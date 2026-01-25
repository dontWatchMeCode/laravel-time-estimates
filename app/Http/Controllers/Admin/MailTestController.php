<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SendTestMailRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class MailTestController extends Controller
{
    public function index(): Response
    {
        $this->authorize('sendMail', \App\Models\User::class);

        return Inertia::render('Admin/MailTest/Index');
    }

    public function send(SendTestMailRequest $request): RedirectResponse
    {
        $this->authorize('sendMail', \App\Models\User::class);

        $email = $request->validated('email');

        try {
            Mail::raw('This is a test email from the Laravel Time Estimates application. If you received this, your mail configuration is working correctly!', function ($message) use ($email) {
                $message->to($email)
                    ->subject('Test Email - Laravel Time Estimates');
            });

            return back()->with('success', 'Test email sent successfully to '.$email);
        } catch (\Exception $e) {
            return back()->with('error', 'Failed to send test email: '.$e->getMessage());
        }
    }
}
