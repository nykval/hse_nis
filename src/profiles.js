(() => {
  // Names are display labels; each profile contains only the six fields in the user's schema.
  window.profileNames = {
    'user-001':'Александр', 'user-002':'Игорь', 'user-003':'Давид',
    'user-004':'Николай', 'user-005':'Екатерина',
  };
  window.syntheticProfiles = [
    { id:'user-001', interests:['city_break','couple','city_walks','architecture','local_food','museums','weekends','getting_there'], destination:'petersburg', origin:'moscow', stage:'planning', verticals:['train','hotel'] },
    { id:'user-002', interests:['beach','hotels','children','pool','all_inclusive','water_activities','vacation','luggage'], destination:'sochi', origin:'kazan', stage:'preparation', verticals:['flight','hotel','tours'] },
    { id:'user-003', interests:['business','aparthotels','solo','restaurants','city_transport','exhibitions','connectivity'], destination:'moscow', origin:'ekaterinburg', stage:'on_trip', verticals:['hotel','flight'] },
    { id:'user-004', interests:['countryside','glamping','friends','road_routes','day_trips','hiking','budget_travel','golden_autumn'], destination:'vladimir', origin:'nizhny', stage:'planning', verticals:['auto','hotel'] },
    { id:'user-005', interests:['sightseeing','unusual_hotels','couple','historic_places','local_food','tastings','theatres','long_holidays'], destination:'kazan', origin:'yaroslavl', stage:'preparation', verticals:['tours','train','hotel'] },
  ];
})();
