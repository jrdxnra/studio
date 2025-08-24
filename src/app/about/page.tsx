import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Image from 'next/image';
import { Mail, Linkedin, Github, Briefcase, MapPin, Rocket } from "lucide-react";

export default function AboutPage() {
  const skills = {
    frontend: ["React & Next.js", "TypeScript", "Tailwind CSS", "ShadCN UI"],
    backend: ["Node.js & Express", "Firebase", "Genkit", "SQL & NoSQL Databases"],
  };

  const quickFacts = [
    { icon: <Briefcase className="w-5 h-5 text-primary" />, title: "Experience", text: "5+ Years" },
    { icon: <MapPin className="w-5 h-5 text-primary" />, title: "Location", text: "Remote / Worldwide" },
    { icon: <Rocket className="w-5 h-5 text-primary" />, title: "Availability", text: "Open to new opportunities" },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-headline">About Me</h1>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
            <Card>
                <CardContent className="p-8">
                    <div className="flex items-center gap-6 mb-6">
                        <Avatar className="w-24 h-24 border-4 border-primary">
                          <AvatarFallback>DV</AvatarFallback>
                        </Avatar>
                        <div>
                            <h2 className="text-3xl font-bold font-headline">Hi, I'm Dev</h2>
                            <p className="text-lg text-muted-foreground">A passionate full-stack developer.</p>
                        </div>
                    </div>
                     <div className="prose prose-lg dark:prose-invert max-w-none text-foreground/90">
                        <p>
                            I'm a developer who loves creating innovative solutions and pushing the boundaries of what's possible with technology. My journey in software development has been driven by curiosity and a desire to build things that make a difference.
                        </p>
                        <p>
                            I specialize in modern web technologies, with expertise in React, Node.js, and cloud platforms. I believe in writing clean, maintainable code and creating user experiences that are both beautiful and functional.
                        </p>
                    </div>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">Skills & Technologies</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div>
                        <h3 className="text-xl font-semibold mb-4 text-primary">Frontend</h3>
                        <ul className="space-y-2 text-foreground/90">
                           {skills.frontend.map(skill => (
                               <li key={skill} className="flex items-center gap-3">
                                   <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                                   <span>{skill}</span>
                               </li>
                           ))}
                        </ul>
                    </div>
                     <div>
                        <h3 className="text-xl font-semibold mb-4 text-primary">Backend & Tools</h3>
                        <ul className="space-y-2 text-foreground/90">
                           {skills.backend.map(skill => (
                               <li key={skill} className="flex items-center gap-3">
                                   <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                                   <span>{skill}</span>
                               </li>
                           ))}
                        </ul>
                    </div>
                </CardContent>
            </Card>
        </div>

        <div className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">Get In Touch</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <Button asChild variant="outline" className="w-full justify-start">
                        <a href="mailto:hello@devibes.com">
                            <Mail /> Email Me
                        </a>
                    </Button>
                     <Button asChild variant="outline" className="w-full justify-start">
                        <a href="#" target="_blank" rel="noopener noreferrer">
                            <Linkedin /> LinkedIn
                        </a>
                    </Button>
                     <Button asChild variant="outline" className="w-full justify-start">
                        <a href="#" target="_blank" rel="noopener noreferrer">
                            <Github /> GitHub
                        </a>
                    </Button>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">Quick Facts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {quickFacts.map((fact) => (
                        <div key={fact.title} className="flex items-start gap-4">
                            {fact.icon}
                            <div>
                                <h4 className="font-semibold">{fact.title}</h4>
                                <p className="text-sm text-muted-foreground">{fact.text}</p>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
