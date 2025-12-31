
import { Officer } from '../types';

export interface CompaniesHouseResponse {
  company_name: string;
  company_number: string;
  company_status: string;
  company_type: string;
  incorporation_date: string;
  registered_office_address: string;
  accounts: {
    next_made_up_to: string;
    due_by: string;
    last_made_up_to: string;
  };
  confirmation_statement: {
    next_statement_date: string;
    due_by: string;
    last_statement_dated: string;
  };
  officers: Officer[];
}

class CompaniesHouseService {
  private readonly BASE_URL = 'https://api.company-information.service.gov.uk';

  private getApiKey(): string | undefined {
    if (typeof process !== 'undefined' && process.env) {
      return (process.env as any).COMPANIES_HOUSE_API_KEY;
    }
    return undefined;
  }

  /**
   * Verifies if the API key is working by fetching a well-known public record (e.g., HMRC)
   */
  async testConnection(): Promise<boolean> {
    const apiKey = this.getApiKey();
    if (!apiKey) return false;

    const authHeader = `Basic ${btoa(apiKey + ':')}`;
    try {
      // Lookup HMRC (07626434) to test auth
      const res = await fetch(`${this.BASE_URL}/company/07626434`, {
        headers: { 'Authorization': authHeader }
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async lookup(companyNumber: string): Promise<CompaniesHouseResponse> {
    const apiKey = this.getApiKey();
    
    if (!apiKey) {
      throw new Error('AUTH_ERROR: Companies House API Key is not configured.');
    }

    const authHeader = `Basic ${btoa(apiKey + ':')}`;
    const headers = {
      'Authorization': authHeader,
      'Accept': 'application/json'
    };

    try {
      const profileRes = await fetch(`${this.BASE_URL}/company/${companyNumber}`, { headers });
      
      if (profileRes.status === 401 || profileRes.status === 403) {
        throw new Error('AUTH_ERROR: Invalid Companies House API Key.');
      }
      
      if (profileRes.status === 404) throw new Error('NOT_FOUND: Company number not found.');
      if (!profileRes.ok) throw new Error(`Companies House API Error: ${profileRes.statusText}`);
      
      const profile = await profileRes.json();
      const officersRes = await fetch(`${this.BASE_URL}/company/${companyNumber}/officers`, { headers });
      const officersData = officersRes.ok ? await officersRes.json() : { items: [] };

      const addr = profile.registered_office_address || {};
      const formattedAddress = [
        addr.address_line_1,
        addr.address_line_2,
        addr.locality,
        addr.region,
        addr.postal_code
      ].filter(Boolean).join(', ');

      return {
        company_name: profile.company_name,
        company_number: profile.company_number,
        company_status: profile.company_status,
        company_type: profile.type,
        incorporation_date: profile.date_of_creation,
        registered_office_address: formattedAddress,
        accounts: {
          next_made_up_to: profile.accounts?.next_made_up_to || 'N/A',
          due_by: profile.accounts?.next_due || 'N/A',
          last_made_up_to: profile.accounts?.last_accounts?.made_up_to || 'N/A'
        },
        confirmation_statement: {
          next_statement_date: profile.confirmation_statement?.next_made_up_to || 'N/A',
          due_by: profile.confirmation_statement?.next_due || 'N/A',
          last_statement_dated: profile.confirmation_statement?.last_made_up_to || 'N/A'
        },
        officers: officersData.items.map((item: any) => ({
          name: item.name,
          role: item.officer_role,
          appointed_on: item.appointed_on || 'N/A',
          nationality: item.nationality || 'N/A',
          country_of_residence: item.country_of_residence || 'United Kingdom',
          date_of_birth: item.date_of_birth ? `${item.date_of_birth.month}/${item.date_of_birth.year}` : undefined,
          address: [
            item.address?.address_line_1,
            item.address?.postal_code
          ].filter(Boolean).join(', ')
        }))
      };
    } catch (error: any) {
      console.error('Companies House Lookup Failed:', error);
      throw error;
    }
  }
}

export const companiesHouseAPI = new CompaniesHouseService();