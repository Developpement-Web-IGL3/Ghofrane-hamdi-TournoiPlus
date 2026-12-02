import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Tournament } from '../../models';
import { TournamentList } from './tournament-list.component';

describe('TournamentList', () => {
  let fixture: ComponentFixture<TournamentList>;
  const tournament: Tournament = {
    id: '1', ownerEmail: 'o@x.io', name: 'Coupe régionale', sport: 'Football', startDate: '2026-12-10',
    endDate: '2026-12-12', location: 'Stade', description: '', rules: '', format: 'elimination',
    status: 'open', maxTeams: 8,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TournamentList] }).compileComponents();
    fixture = TestBed.createComponent(TournamentList);
  });

  it('affiche un message quand la liste est vide', async () => {
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Aucun tournoi');
  });

  it('affiche les tournois et émet la sélection', async () => {
    fixture.componentRef.setInput('tournaments', [tournament]);
    fixture.componentRef.setInput('selectedId', '1');
    const selected = vi.fn();
    fixture.componentInstance.selected.subscribe(selected);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Coupe régionale');
    expect(element.querySelector('li')?.classList).toContain('selected');
    (element.querySelector('.tournament-choice') as HTMLButtonElement).click();
    expect(selected).toHaveBeenCalledWith(tournament);
  });
});
