import { TestBed } from '@angular/core/testing';
import { BarStateService } from './bar-state.service';
import { GoogleDriveSyncService } from './google-drive-sync.service';

describe('GoogleDriveSyncService', () => {
  let bar: BarStateService;
  let drive: GoogleDriveSyncService;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({});
    bar = TestBed.inject(BarStateService);
    drive = TestBed.inject(GoogleDriveSyncService);
    bar.resetToStarterPack();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('persists OAuth Client ID and auto-sync preference in localStorage', () => {
    expect(drive.isConfigured()).toBeFalse();

    drive.setClientId('  123456-test.apps.googleusercontent.com  ');
    drive.setAutoSync(false);
    TestBed.flushEffects();

    expect(drive.clientId()).toBe('123456-test.apps.googleusercontent.com');
    expect(drive.isConfigured()).toBeTrue();
    expect(drive.autoSync()).toBeFalse();

    const saved = JSON.parse(
      localStorage.getItem('home_bar_gdrive_config_v1') || '{}'
    );
    expect(saved.clientId).toBe('123456-test.apps.googleusercontent.com');
    expect(saved.autoSync).toBeFalse();
  });

  it('merges remote state cleanly without losing local inventory, custom recipes, or ratings', () => {
    bar.clearInventory();
    bar.setInventoryState('bourbon', true);
    bar.setRating('old-fashioned', 9);

    const remotePayload = JSON.stringify({
      version: 5,
      ingredients: [
        ...bar.ingredients(),
        {
          id: 'yuzu-juice',
          name: 'Yuzu Juice',
          category: 'mixer-garnish',
          aliases: [],
        },
      ],
      inventoryIds: ['gin', 'yuzu-juice'],
      recipes: [
        {
          id: 'cloud-yuzu-fizz',
          name: 'Cloud Yuzu Fizz',
          tags: ['Custom'],
          ingredients: [
            { ingredientId: 'gin', amount: '2 oz' },
            { ingredientId: 'yuzu-juice', amount: '0.75 oz' },
          ],
          instructions: 'Shake and strain.',
        },
      ],
      ratings: {
        'cloud-yuzu-fizz': 8,
        'old-fashioned': 4, // local rating should take precedence
      },
    });

    const summary = bar.mergeRemoteState(remotePayload);
    expect(summary.addedIngredients).toBe(1);
    expect(summary.addedRecipes).toBe(1);
    expect(summary.addedInventory).toBe(2);
    expect(summary.addedRatings).toBe(1);

    expect(bar.inventoryIdSet().has('bourbon')).toBeTrue();
    expect(bar.inventoryIdSet().has('gin')).toBeTrue();
    expect(bar.inventoryIdSet().has('yuzu-juice')).toBeTrue();
    expect(bar.recipes().some((r) => r.id === 'cloud-yuzu-fizz')).toBeTrue();
    expect(bar.getRating('old-fashioned')).toBe(9);
    expect(bar.getRating('cloud-yuzu-fizz')).toBe(8);
  });

  it('pushes and pulls bar state via Google Drive appDataFolder REST API', async () => {
    drive.setClientId('123456-test.apps.googleusercontent.com');
    TestBed.flushEffects();
    // Seed a valid session token directly for unit testing Drive REST calls
    sessionStorage.setItem(
      'home_bar_gdrive_token_v1',
      JSON.stringify({
        accessToken: 'fake-token',
        expiresAt: Date.now() + 600_000,
        clientId: '123456-test.apps.googleusercontent.com',
      })
    );

    // Re-create service so it picks up the session token
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    bar = TestBed.inject(BarStateService);
    drive = TestBed.inject(GoogleDriveSyncService);
    bar.resetToStarterPack();
    bar.setRating('sidecar', 10);

    let uploadedBody = '';
    const fetchSpy = spyOn(window, 'fetch').and.callFake(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('spaces=appDataFolder') && (!init?.method || init.method === 'GET')) {
          return new Response(
            JSON.stringify({
              files: uploadedBody
                ? [
                    {
                      id: 'drive-file-1',
                      name: 'home-bar-state.json',
                      modifiedTime: new Date().toISOString(),
                      size: String(uploadedBody.length),
                    },
                  ]
                : [],
            }),
            { status: 200 }
          );
        }
        if (url.includes('uploadType=multipart') && init?.method === 'POST') {
          const text = String(init.body ?? '');
          const parts = text.split('\r\n\r\n');
          uploadedBody = parts[2].split('\r\n--')[0];
          return new Response(
            JSON.stringify({
              id: 'drive-file-1',
              name: 'home-bar-state.json',
              modifiedTime: new Date().toISOString(),
              size: String(uploadedBody.length),
            }),
            { status: 200 }
          );
        }
        if (url.includes('/files/drive-file-1?alt=media')) {
          return new Response(uploadedBody, { status: 200 });
        }
        return new Response('Not found', { status: 404 });
      }
    );

    const pushed = await drive.pushToDrive(false);
    expect(pushed).toBeTrue();
    expect(drive.remoteFile()?.id).toBe('drive-file-1');
    expect(uploadedBody).toContain('"sidecar": 10');

    // Clear local state, then pull back from Drive
    bar.resetToBlank();
    expect(bar.recipes().length).toBe(0);

    const pulled = await drive.pullFromDrive();
    expect(pulled).toBeTrue();
    expect(bar.getRating('sidecar')).toBe(10);
    expect(bar.recipes().length).toBeGreaterThanOrEqual(450);
    expect(fetchSpy).toHaveBeenCalled();
  });
});
