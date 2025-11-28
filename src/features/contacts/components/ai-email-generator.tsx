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
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Sparkles, 
  Copy, 
  Check, 
  Loader2, 
  RefreshCw,
  Wand2,
  Mail,
  Building2,
  User,
  AlertCircle,
  Info,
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

const toneOptions: { value: EmailTone; label: string; description: string; emoji: string }[] = [
  { value: 'professional', label: 'Professional', description: 'Business-appropriate and polished', emoji: '💼' },
  { value: 'friendly', label: 'Friendly', description: 'Warm and approachable', emoji: '😊' },
  { value: 'formal', label: 'Formal', description: 'Official and respectful', emoji: '🎩' },
  { value: 'casual', label: 'Casual', description: 'Relaxed and conversational', emoji: '👋' },
];

const purposeOptions: { value: EmailPurpose; label: string; description: string; icon: string }[] = [
  { value: 'inquiry', label: 'Inquiry', description: 'Ask questions or request information', icon: '❓' },
  { value: 'meeting', label: 'Meeting Request', description: 'Schedule a meeting or call', icon: '📅' },
  { value: 'collaboration', label: 'Collaboration', description: 'Propose working together', icon: '🤝' },
  { value: 'information', label: 'Information', description: 'Share information or updates', icon: '📢' },
  { value: 'follow-up', label: 'Follow-up', description: 'Follow up on previous contact', icon: '🔄' },
  { value: 'introduction', label: 'Introduction', description: 'Introduce yourself or organization', icon: '👤' },
];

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
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
                <Wand2 className="h-5 w-5 text-primary" />
              </div>
              AI Email Generator
            </DialogTitle>
            <DialogDescription className="text-base">
              Generate a personalized, professional email using AI
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Contact Info Card */}
            <div className="rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 to-transparent p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">
                      {contact.firstName} {contact.lastName}
                    </h3>
                    {contact.title && (
                      <Badge variant="secondary" className="text-xs">
                        {contact.title}
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" />
                      {contact.email}
                    </div>
                    <div className="flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5" />
                      {contact.agency.name}, {contact.agency.state}
                    </div>
                  </div>
                  {contact.department && (
                    <p className="text-xs text-muted-foreground">
                      Department: {contact.department}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Configuration Section */}
            <div className="space-y-4">
              <div className="space-y-3">
                <Label className="text-base font-semibold">Email Settings</Label>
                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Email Tone */}
                  <div className="space-y-2">
                    <Label htmlFor="tone" className="text-sm font-medium flex items-center gap-2">
                      Tone
                      <Info className="h-3.5 w-3.5 text-muted-foreground" />
                    </Label>
                    <Select value={tone} onValueChange={(v) => setTone(v as EmailTone)}>
                      <SelectTrigger id="tone" className="h-auto">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {toneOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            <div className="flex items-center gap-3 py-1">
                              <span className="text-lg">{option.emoji}</span>
                              <div className="flex flex-col items-start">
                                <span className="font-medium">{option.label}</span>
                                <span className="text-xs text-muted-foreground">
                                  {option.description}
                                </span>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Email Purpose */}
                  <div className="space-y-2">
                    <Label htmlFor="purpose" className="text-sm font-medium flex items-center gap-2">
                      Purpose
                      <Info className="h-3.5 w-3.5 text-muted-foreground" />
                    </Label>
                    <Select value={purpose} onValueChange={(v) => setPurpose(v as EmailPurpose)}>
                      <SelectTrigger id="purpose" className="h-auto">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {purposeOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            <div className="flex items-center gap-3 py-1">
                              <span className="text-lg">{option.icon}</span>
                              <div className="flex flex-col items-start">
                                <span className="font-medium">{option.label}</span>
                                <span className="text-xs text-muted-foreground">
                                  {option.description}
                                </span>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Context Input */}
              <div className="space-y-2">
                <Label htmlFor="context" className="text-sm font-medium">
                  Your Message Details
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    • What would you like to communicate?
                  </span>
                </Label>
                <Textarea
                  id="context"
                  placeholder="Example: I'm reaching out to learn more about your agency's sustainability initiatives. Our organization specializes in renewable energy solutions, and I believe there may be opportunities for collaboration..."
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  rows={5}
                  className={cn(
                    "resize-none transition-all",
                    "focus:ring-2 focus:ring-primary/20",
                    context.length > 0 && "border-primary/50"
                  )}
                  disabled={isGenerating}
                />
                <div className="flex items-center justify-between text-xs">
                  <p className="text-muted-foreground">
                    💡 Be specific - the more details you provide, the better the AI can craft your email
                  </p>
                  <span className={cn(
                    "font-medium",
                    context.length < 50 ? "text-muted-foreground" : "text-primary"
                  )}>
                    {context.length} chars
                  </span>
                </div>
              </div>
            </div>

            {/* Generate Button */}
            {!generatedEmail && (
              <>
                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating || !context.trim() || context.length < 20}
                  className="w-full h-12 text-base font-semibold bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Generating Your Email...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 mr-2" />
                      Generate Professional Email
                    </>
                  )}
                </Button>

                {context.trim() && context.length < 20 && (
                  <p className="text-xs text-amber-600 dark:text-amber-500 text-center -mt-2">
                    Please provide at least 20 characters for better results
                  </p>
                )}
              </>
            )}

            {/* Generated Email Display */}
            {generatedEmail && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Label className="text-base font-semibold">Your Generated Email</Label>
                    <Badge variant="default" className="gap-1">
                      <Sparkles className="h-3 w-3" />
                      AI Powered
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleReset}
                      disabled={isGenerating}
                      className="h-9"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Generate New
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleCopy}
                      disabled={isGenerating}
                      className="h-9"
                    >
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
                  </div>
                </div>

                <div className="relative rounded-lg border-2 border-primary/20 overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary/50 to-primary" />
                  <Textarea
                    value={generatedEmail}
                    onChange={(e) => setGeneratedEmail(e.target.value)}
                    rows={18}
                    className={cn(
                      "font-mono text-sm resize-none border-0 rounded-none",
                      "focus-visible:ring-0 focus-visible:ring-offset-0",
                      "bg-muted/30"
                    )}
                  />
                </div>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    ✏️ <strong>Editable:</strong> Feel free to customize the email before copying. 
                    The AI provides a strong foundation that you can personalize further.
                  </AlertDescription>
                </Alert>
              </div>
            )}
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
