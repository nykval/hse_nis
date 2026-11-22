(() => {
  window.profileNames = {
    'user-001':'Александр', 'user-002':'Игорь', 'user-003':'Давид',
    'user-004':'Николай', 'user-005':'Екатерина',
  };
  const presale = (city, verticals) => ({
    destination:window.cardFields.completeDestination({city}),
    verticals, tripStart:'', tripEnd:'', searchedAt:'',
  });
  window.syntheticProfiles = [
    { id:'user-001', interests:['city_break','couple','city_walks','architecture','local_food','museums','weekends','getting_there'], stage:'planning', presales:[presale('petersburg', ['train','hotel'])] },
    { id:'user-002', interests:['beach','hotels','children','pool','all_inclusive','water_activities','vacation','luggage'], stage:'preparation', presales:[presale('sochi', ['flight','hotel','tours'])] },
    { id:'user-003', interests:['business','aparthotels','solo','restaurants','city_transport','exhibitions','connectivity'], stage:'on_trip', presales:[presale('moscow', ['hotel','flight'])] },
    { id:'user-004', interests:['countryside','glamping','friends','road_routes','day_trips','hiking','budget_travel','golden_autumn'], stage:'planning', presales:[presale('vladimir', ['auto','hotel'])] },
    { id:'user-005', interests:['sightseeing','unusual_hotels','couple','historic_places','local_food','tastings','theatres','long_holidays'], stage:'preparation', presales:[presale('kazan', ['tours','train','hotel'])] },
  ];
})();
