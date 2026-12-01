import { useState, useEffect } from 'react';
import CarItem from 'components/CarItem/CarItem';
import { WrapperFilter, WrapperList, LoadMore } from './Catalog.styled';
import Filter from 'components/Filter/Filter';

import {
  useGetAdvertsQuery,
  useGetCarsByPageQuery,
} from '../../redux/operations';
import { Loader } from 'components/Loader/Loader';
import NavBar from 'components/NavBar/NavBar';

const getCarKey = car =>
  car?.id ||
  `${car?.make || 'car'}-${car?.model || 'model'}-${car?.year || ''}`;

export default function Catalog() {
  const [page, setPage] = useState(1);
  const [allCars, setAllCars] = useState([]);
  const { data, error, isLoading, isFetching } = useGetCarsByPageQuery(page);
  const { data: allAdverts } = useGetAdvertsQuery();

  const [filters, setFilters] = useState({
    make: '',
    filteredPrices: [],
    minMileage: '',
    maxMileage: '',
  });
  const [filteredAdverts, setFilteredAdverts] = useState(null);
  const [isFiltering, setIsFiltering] = useState(false);

  const loadMore = () => {
    setPage(prevPage => prevPage + 1);
  };

  useEffect(() => {
    if (Array.isArray(data) && data.length > 0) {
      setAllCars(prevCatalog => {
        const existingIds = new Set(prevCatalog.map(item => getCarKey(item)));
        const nextUniqueCars = data.filter(
          item => !existingIds.has(getCarKey(item))
        );
        return [...prevCatalog, ...nextUniqueCars];
      });
    }
  }, [data]);

  useEffect(() => {
    if (!isFiltering || !Array.isArray(allAdverts)) {
      return;
    }

    const hasActiveFilters =
      Boolean(filters.make) ||
      (Array.isArray(filters.filteredPrices) &&
        filters.filteredPrices.length > 0) ||
      Boolean(filters.minMileage) ||
      Boolean(filters.maxMileage);

    if (!hasActiveFilters) {
      setFilteredAdverts([]);
      return;
    }

    const filteredAdverts = allAdverts.filter(advert => {
      if (filters.make?.value && advert.make !== filters.make.value) {
        return false;
      }

      if (
        Array.isArray(filters.filteredPrices) &&
        filters.filteredPrices.length > 0 &&
        !filters.filteredPrices.some(
          priceObj => priceObj.value === advert.rentalPrice.replace('$', '')
        )
      ) {
        return false;
      }

      if (
        Number.isFinite(filters.minMileage) &&
        advert.mileage < filters.minMileage
      ) {
        return false;
      }

      if (
        Number.isFinite(filters.maxMileage) &&
        advert.mileage > filters.maxMileage
      ) {
        return false;
      }

      return true;
    });

    setFilteredAdverts(filteredAdverts);
  }, [filters, allAdverts, isFiltering]);

  const makes = allAdverts
    ? [...new Set(allAdverts.map(advert => advert.make))]
    : [];
  const prices = allAdverts
    ? [
        ...new Set(
          allAdverts.map(advert => advert.rentalPrice.replace('$', ''))
        ),
      ]
    : [];
  const mileage = allAdverts
    ? [...new Set(allAdverts.map(advert => advert.mileage))]
    : [];
  const minMileage = mileage.length ? Math.min(...mileage) : null;
  const maxMileage = mileage.length ? Math.max(...mileage) : null;

  return (
    <>
      <NavBar />
      <WrapperFilter>
        <Filter
          makes={makes}
          prices={prices}
          minMileage={minMileage}
          maxMileage={maxMileage}
          onFilterChange={newFilters => {
            setFilters(newFilters);
            setIsFiltering(true);
          }}
          filters={filters}
        />
      </WrapperFilter>
      <WrapperList>
        {isFiltering ? (
          filteredAdverts !== null && filteredAdverts.length > 0 ? (
            filteredAdverts.map((car, index) => (
              <CarItem key={`${getCarKey(car)}-${index}`} data={car} />
            ))
          ) : (
            <div>No matches found based on the chosen criteria.</div>
          )
        ) : error ? (
          <>Oops, there was an error...</>
        ) : isLoading ? (
          <Loader />
        ) : allCars.length > 0 ? (
          allCars.map(car => <CarItem key={getCarKey(car)} data={car} />)
        ) : null}
        {!isFiltering && data && data.length >= 8 && (
          <LoadMore variant="text" onClick={loadMore} disabled={isFetching}>
            Load more
          </LoadMore>
        )}
      </WrapperList>
    </>
  );
}
