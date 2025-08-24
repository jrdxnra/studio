import { config } from 'dotenv';
config();

import '@/ai/flows/draft-email-notification.ts';
import '@/ai/flows/generate-project-tags.ts';
import '@/ai/flows/summarize-project-description.ts';
import '@/ai/flows/email-notification.ts';