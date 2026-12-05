import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface BusinessSettings {
  businessName: string;
  email: string;
  phone: string;
  address: string;
  description: string;

  currency: string;
  dateFormat: string;
  lowStockLimit: number;

  lowStockNotifications: boolean;
  orderNotifications: boolean;
  salesNotifications: boolean;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './settings.html',
  styleUrl: './settings.css'
})
export class Settings implements OnInit {

  activeSection:
    'business' |
    'preferences' |
    'notifications' |
    'security' = 'business';


  businessLogo = '';


  settings: BusinessSettings = {

    businessName:
      'My Business',

    email:
      '',

    phone:
      '',

    address:
      '',

    description:
      '',

    currency:
      'NPR',

    dateFormat:
      'MMM DD, YYYY',

    lowStockLimit:
      5,

    lowStockNotifications:
      true,

    orderNotifications:
      true,

    salesNotifications:
      true

  };


  // ==========================================
  // INIT
  // ==========================================

  ngOnInit(): void {

    this.loadSettings();

  }


  // ==========================================
  // LOAD SETTINGS
  // ==========================================

  loadSettings(): void {

    const savedSettings =
      localStorage.getItem(
        'business_settings'
      );


    if (savedSettings) {

      try {

        const saved =
          JSON.parse(
            savedSettings
          );


        this.settings = {

          ...this.settings,

          ...saved

        };

      } catch {

        console.log(
          'Could not load settings.'
        );

      }

    }


    const savedLogo =
      localStorage.getItem(
        'business_logo'
      );


    if (savedLogo) {

      this.businessLogo =
        savedLogo;

    }

  }


  // ==========================================
  // SAVE SETTINGS
  // ==========================================

  saveSettings(): void {

    localStorage.setItem(
      'business_settings',
      JSON.stringify(
        this.settings
      )
    );


    if (this.businessLogo) {

      localStorage.setItem(
        'business_logo',
        this.businessLogo
      );

    }


    window.dispatchEvent(
      new Event(
        'settingsUpdated'
      )
    );


    alert(
      'Settings saved successfully!'
    );

  }


  // ==========================================
  // UPLOAD LOGO
  // ==========================================

  uploadLogo(
    event: Event
  ): void {

    const input =
      event.target as HTMLInputElement;


    if (
      !input.files ||
      input.files.length === 0
    ) {

      return;

    }


    const file =
      input.files[0];


    const reader =
      new FileReader();


    reader.onload = () => {

      this.businessLogo =
        reader.result as string;

    };


    reader.readAsDataURL(file);

  }


  // ==========================================
  // REMOVE LOGO
  // ==========================================

  removeLogo(): void {

    this.businessLogo = '';

    localStorage.removeItem(
      'business_logo'
    );

    window.dispatchEvent(
      new Event(
        'settingsUpdated'
      )
    );

  }


  // ==========================================
  // CLEAR LOCAL PREFERENCES
  // ==========================================

  clearLocalPreferences(): void {

    const confirmed =
      confirm(
        'Clear local browser preferences? Your MySQL database and backend business records will not be deleted.'
      );


    if (!confirmed) {

      return;

    }


    localStorage.removeItem(
      'business_settings'
    );

    localStorage.removeItem(
      'business_logo'
    );


    window.dispatchEvent(
      new Event(
        'settingsUpdated'
      )
    );


    alert(
      'Local preferences have been cleared.'
    );


    window.location.reload();

  }

}