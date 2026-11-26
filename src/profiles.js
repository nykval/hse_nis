(() => {
  window.profileNames = {
    'user-001':'Александр', 'user-002':'Игорь', 'user-003':'Давид',
    'user-004':'Николай', 'user-005':'Екатерина',
  };
  const presale = (destination, verticals, tripStart = '', tripEnd = '', searchedAt = '') => ({
    destination: window.cardFields.completeDestination(destination),
    verticals, tripStart, tripEnd, searchedAt,
  });
  window.syntheticProfiles = [
    {
      id: 'user-001', stage: 'planning',
      interests: [
        'health','country_houses','spa','sauna','fireplace','couple','friends','day_trips',
        'architecture','farms_cheese','tastings','museums','weekends','getting_there','discounts',
      ],
      presales: [
        presale({city:'petersburg'}, ['flight','hotel'], '2026-09-01', '2026-09-10', '2026-09-01'),
        presale({city:'ekaterinburg'}, ['flight','hotel'], '2026-10-01', '2026-10-10', '2026-10-01'),
        presale({city:'perm'}, ['train'], '2026-12-01', '2026-12-10', '2026-12-01'),
      ],
    },
    {
      id: 'user-002', stage: 'preparation',
      interests: ['beach','city_break','countryside','sightseeing','health','relax','vacation'],
      presales: [
        presale({city:'sochi'}, ['all_tickets','flight','hotel','tours']),
        presale({city:'tula'}, ['tours']),
        presale({city:'nizhny'}, ['train']),
      ],
    },
    {
      id: 'user-003', stage: 'planning',
      interests: [
        'beach','health','hotels','glamping','spa','sauna','friends','city_walks','mountains',
        'extreme','local_food','city_transport','terminals',
      ],
      presales: [
        presale({city:'dombay'}, ['train','hotel'], '2027-01-03', '2027-01-09', '2026-11-24'),
        presale({city:'sharm'}, ['flight'], '2027-03-08', '2027-03-15', '2026-12-03'),
        presale({city:'yaroslavl'}, ['all_tickets'], '2026-12-04', '2026-12-07', '2026-11-30'),
        presale({city:'yaroslavl'}, ['hotel'], '2026-12-04', '2026-12-07', '2026-11-30'),
      ],
    },
    {
      id: 'user-004', stage: 'planning',
      interests: ['countryside','glamping','friends','road_routes','day_trips','hiking','budget_travel','golden_autumn'],
      presales: [
        presale({city:'vladimir'}, ['hotel','auto']),
        presale({city:'vyborg'}, ['flight']),
        presale({city:'suzdal'}, ['train','hotel']),
      ],
    },
    {
      id: 'user-005', stage: 'preparation',
      interests: [
        'sightseeing','hotels','country_houses','solo','city_walks','historic_places','unusual_places',
        'mountains','lakes_waterfalls','reserves','museums','free_places',
      ],
      presales: [
        presale({city:'kazan'}, ['train','hotel','tours'], '2027-01-04', '2027-01-07', '2026-11-23'),
        presale({country:'vietnam'}, ['all_tickets'], '2027-03-08', '2027-03-14', '2026-11-15'),
        presale({city:'tula'}, ['suburban'], '2026-12-30', '', '2026-11-25'),
      ],
    },
  ];
})();
