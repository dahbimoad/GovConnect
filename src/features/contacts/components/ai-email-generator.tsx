'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Sparkles, 
  Copy, 
  Check, 
  Loader2, 
  RefreshCw,
  Wand2,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { generateEmail } from '../actions/generate-email';

interface Contact {
  firstName: string;
  lastName: string;
  title?: string | null;
  department?: string | null;
  email: string;
  agency: {
    name: string;
    state: string;
    type: string;
  };
}

interface AIEmailGeneratorProps {
  contact: Contact;
  trigger?: React.ReactNode;
}

type EmailTone = 'professional' | 'friendly' | 'formal' | 'casual';
type EmailPurpose = 'inquiry' | 'meeting' | 'collaboration' | 'information' | 'follow-up' | 'introduction';

const toneDescriptions: Record<EmailTone, string> = {
  professional: 'Business-appropriate and polished',
  friendly: 'Warm and approachable',
  formal: 'Official and respectful',
  casual: 'Relaxed and conversational',
};

const purposeDescriptions: Record<EmailPurpose, string> = {
  inquiry: 'Ask questions or request information',
  meeting: 'Schedule a meeting or call',
  collaboration: 'Propose working together',
  information: 'Share information or updates',
  'follow-up': 'Follow up on previous contact',
  introduction: 'Introduce yourself or your organization',
};

export function AIEmailGenerator({ contact, trigger }: AIEmailGeneratorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  
  const [tone, setTone] = useState<EmailTone>('professional');
  const [purpose, setPurpose] = useState<EmailPurpose>('inquiry');
  const [context, setContext] = useState('');
  const [generatedEmail, setGeneratedEmail] = useState('');

  const handleGenerate = async () => {
    if (!context.trim()) {
      toast.error('Please provide some context for the email');
      return;
    }

    setIsGenerating(true);
    setGeneratedEmail('');

    try {
      const response = await generateEmail({
        contactName: `${contact.firstName} ${contact.lastName}`,
        contactTitle: contact.title,
        contactDepartment: contact.department,
        agencyName: contact.agency.name,
        agencyState: contact.agency.state,
        agencyType: contact.agency.type,
        tone,
        purpose,
        context,
      });

      if (response.status === 'ERROR') {
        throw new Error(response.message);
      }

      const emailText = `Subject: ${response.data!.subject}

${response.data!.body}`;

      setGeneratedEmail(emailText);
      toast.success('Email generated successfully!', {
        description: 'You can now edit and copy the email',
      });
    } catch (error) {
      toast.error('Failed to generate email', {
        description: error instanceof Error ? error.message : 'Please try again',
      });
      console.error('Email generation error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedEmail);
      setIsCopied(true);
      toast.success('Email copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      toast.error('Failed to copy email');
    }
  };

  const handleReset = () => {
    setGeneratedEmail('');
    setContext('');
    setTone('professional');
    setPurpose('inquiry');
  };

  return (
    <>
      {trigger ? (
        <div onClick={() => setIsOpen(true)}>{trigger}</div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(true)}
          className="w-full"
        >
          <Sparkles className="h-4 w-4 mr-2" />
          Generate AI Email
        </Button>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wand2 className="h-5 w-5 text-primary" />
              AI Email Generator
            </DialogTitle>
            <DialogDescription>
              Generate a personalized email to {contact.firstName} {contact.lastName} at{' '}
              {contact.agency.name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Configuration Section */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Email Tone */}
                <div className="space-y-2">
                  <Label htmlFor="tone">Email Tone</Label>
                  <Select value={tone} onValueChange={(v) => setTone(v as EmailTone)}>
                    <SelectTrigger id="tone">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(toneDescriptions).map(([value, description]) => (
                        <SelectItem key={value} value={value}>
                          <div className="flex flex-col items-start">
                            <span className="font-medium capitalize">{value}</span>
                            <span className="text-xs text-muted-foreground">{description}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Email Purpose */}
                <div className="space-y-2">
                  <Label htmlFor="purpose">Email Purpose</Label>
                  <Select value={purpose} onValueChange={(v) => setPurpose(v as EmailPurpose)}>
                    <SelectTrigger id="purpose">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(purposeDescriptions).map(([value, description]) => (
                        <SelectItem key={value} value={value}>
                          <div className="flex flex-col items-start">
                            <span className="font-medium capitalize">{value.replace('-', ' ')}</span>
                            <span className="text-xs text-muted-foreground">{description}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Context Input */}
              <div className="space-y-2">
                <Label htmlFor="context">
                  Context & Details
                  <span className="text-xs text-muted-foreground ml-2">
                    (What do you want to communicate?)
                  </span>
                </Label>
                <Textarea
                  id="context"
                  placeholder="E.g., I'm interested in learning about your agency's environmental programs and would like to discuss potential collaboration opportunities..."
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  rows={4}
                  className="resize-none"
                  disabled={isGenerating}
                />
                <p className="text-xs text-muted-foreground">
                  Provide key points you want to include. The AI will craft them into a professional email.
                </p>
              </div>
            </div>

            {/* Generate Button */}
            {!generatedEmail && (
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !context.trim()}
                className="w-full"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating Email...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Email
                  </>
                )}
              </Button>
            )}

            {/* Generated Email Display */}
            {generatedEmail && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Generated Email</Label>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleReset}
                      disabled={isGenerating}
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Start Over
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopy}
                      disabled={isGenerating}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-4 w-4 mr-2 text-green-500" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                </div>
                <div className="relative">
                  <Textarea
                    value={generatedEmail}
                    onChange={(e) => setGeneratedEmail(e.target.value)}
                    rows={16}
                    className={cn(
                      "font-mono text-sm resize-none",
                      "border-2 border-primary/20 focus:border-primary/50"
                    )}
                  />
                  <div className="absolute top-2 right-2">
                    <div className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-md flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      AI Generated
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  ✏️ Feel free to edit the email before copying. Click &quot;Copy&quot; to copy to clipboard.
                </p>
              </div>
            )}

            {/* Contact Info Summary */}
            <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
              <p className="text-sm font-medium">Contact Information</p>
              <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <div>
                  <span className="font-medium">Name:</span> {contact.firstName} {contact.lastName}
                </div>
                <div>
                  <span className="font-medium">Email:</span> {contact.email}
                </div>
                {contact.title && (
                  <div>
                    <span className="font-medium">Title:</span> {contact.title}
                  </div>
                )}
                {contact.department && (
                  <div>
                    <span className="font-medium">Department:</span> {contact.department}
                  </div>
                )}
                <div className="col-span-2">
                  <span className="font-medium">Agency:</span> {contact.agency.name} ({contact.agency.state})
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Close
            </Button>
            {generatedEmail && (
              <Button onClick={handleCopy} disabled={isCopied}>
                {isCopied ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Email
                  </>
                )}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
