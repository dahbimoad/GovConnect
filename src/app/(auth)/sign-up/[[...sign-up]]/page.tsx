import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
    return (
        <div className="min-h-screen flex items-center justify-center">
            <SignUp 
                appearance={{
                    elements: {
                        formFieldInput: 'rounded-md',
                        footerActionLink: 'text-primary hover:text-primary/90',
                    },
                }}
            />
        </div>
    );
}
