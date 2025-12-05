import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { changeLanguage, getCurrentLanguage } from "@/i18n";

export function LanguageToggle() {
  const { t } = useTranslation();
  const [currentLang, setCurrentLang] = useState<'en' | 'ur'>(getCurrentLanguage());

  useEffect(() => {
    const savedLang = localStorage.getItem('language') as 'en' | 'ur' | null;
    if (savedLang) {
      setCurrentLang(savedLang);
      changeLanguage(savedLang);
    }
  }, []);

  const handleLanguageChange = (lang: 'en' | 'ur') => {
    setCurrentLang(lang);
    changeLanguage(lang);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" data-testid="language-toggle">
          <Globe className="h-5 w-5" />
          <span className="absolute -bottom-1 -right-1 text-[10px] font-bold bg-primary text-primary-foreground rounded px-1">
            {currentLang.toUpperCase()}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem 
          onClick={() => handleLanguageChange('en')}
          className={currentLang === 'en' ? 'bg-primary/10' : ''}
          data-testid="lang-english"
        >
          <span className="mr-2">🇬🇧</span>
          {t('language.english')}
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => handleLanguageChange('ur')}
          className={currentLang === 'ur' ? 'bg-primary/10' : ''}
          data-testid="lang-urdu"
        >
          <span className="mr-2">🇵🇰</span>
          {t('language.urdu')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
