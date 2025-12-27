import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Filter, Star, MapPin, Search as SearchIcon, Stethoscope, Loader2 } from 'lucide-react';
import { SPECIALTIES } from '../constants';
import { api } from '../services/api';
import { Doctor } from '../types';

const Search: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialSpec = searchParams.get('spec') || '';

  const [query, setQuery] = useState(initialQuery);
  const [selectedSpecialty, setSelectedSpecialty] = useState(initialSpec);
  const [filterOnline, setFilterOnline] = useState(false);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  // Load doctors từ API
  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const data = await api.getDoctors(initialQuery || undefined, initialSpec || undefined);
        if (data && Array.isArray(data)) {
          setDoctors(data);
        } else {
          setDoctors([]);
        }
      } catch (err) {
        console.error('Error fetching doctors:', err);
        setDoctors([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, [initialQuery, initialSpec]);

  // Filter doctors theo query và filterOnline (API đã filter theo specialty)
  const filteredDoctors = useMemo(() => {
    if (!query && !filterOnline) {
      return doctors;
    }
    
    return doctors.filter((doc) => {
      const matchesQuery = !query || 
        doc.name.toLowerCase().includes(query.toLowerCase()) || 
        doc.hospital.toLowerCase().includes(query.toLowerCase());
      const matchesOnline = filterOnline ? doc.isOnlineAvailable : true;
      
      return matchesQuery && matchesOnline;
    });
  }, [doctors, query, filterOnline]);

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row gap-6">
          
          {/* Sidebar Filters */}
          <div className="w-full md:w-1/4">
            <div className="bg-white p-6 rounded-lg shadow-sm sticky top-24">
              <div className="flex items-center gap-2 mb-4 text-gray-800">
                <Filter size={20} />
                <h3 className="font-bold text-lg">Bộ lọc</h3>
              </div>
              
              <div className="space-y-6">
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">Tìm kiếm</label>
                   <div className="relative">
                      <SearchIcon className="absolute left-3 top-2.5 text-gray-400" size={16} />
                      <input 
                        type="text" 
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            // Reload với query mới
                            window.location.href = `/search?q=${encodeURIComponent(query)}${selectedSpecialty ? `&spec=${encodeURIComponent(selectedSpecialty)}` : ''}`;
                          }
                        }}
                        placeholder="Tên bác sĩ, bệnh viện..."
                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-teal-500 focus:border-teal-500"
                      />
                   </div>
                </div>

                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">Chuyên khoa</label>
                   <select 
                      value={selectedSpecialty}
                      onChange={(e) => {
                        setSelectedSpecialty(e.target.value);
                        // Reload với specialty mới
                        window.location.href = `/search?q=${encodeURIComponent(query)}${e.target.value ? `&spec=${encodeURIComponent(e.target.value)}` : ''}`;
                      }}
                      className="w-full border border-gray-300 rounded-md p-2 text-sm focus:ring-teal-500 focus:border-teal-500"
                   >
                     <option value="">Tất cả chuyên khoa</option>
                     {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                   </select>
                </div>

                <div>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={filterOnline}
                      onChange={(e) => setFilterOnline(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                    />
                    <span className="text-sm text-gray-700">Chỉ hiện bác sĩ khám từ xa</span>
                  </label>
                </div>

                <div className="pt-4 border-t">
                  <button 
                    onClick={() => {setQuery(''); setSelectedSpecialty(''); setFilterOnline(false)}}
                    className="w-full text-center text-sm text-gray-500 hover:text-teal-600"
                  >
                    Xóa bộ lọc
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Results List */}
          <div className="w-full md:w-3/4">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Kết quả ({filteredDoctors.length} bác sĩ)
            </h2>
            
            {loading ? (
              <div className="text-center py-20 bg-white rounded-lg border border-gray-200">
                <Loader2 className="animate-spin mx-auto h-12 w-12 text-teal-600 mb-4" />
                <p className="text-gray-500">Đang tải danh sách bác sĩ...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDoctors.length > 0 ? (
                  filteredDoctors.map((doc: Doctor) => (
                    <div key={doc._id || doc.id} className="bg-white rounded-lg shadow-sm p-6 flex flex-col md:flex-row gap-6 transition hover:shadow-md border border-gray-100">
                      <div className="flex-shrink-0 flex justify-center md:justify-start">
                        <img src={doc.avatar} alt={doc.name} className="w-24 h-24 rounded-full object-cover border-2 border-teal-50" />
                      </div>
                      
                      <div className="flex-grow">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-lg font-bold text-gray-900">{doc.name}</h3>
                            <div className="text-teal-600 font-medium text-sm mb-1">
                              {doc.primarySpecialty || doc.specialty || 'Chưa có chuyên khoa'}
                            </div>
                            <div className="text-gray-500 text-sm flex items-center gap-1 mb-2">
                              <MapPin size={14} /> {doc.hospital || 'Chưa gán'} {doc.location ? `- ${doc.location}` : ''}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded text-yellow-700 text-sm font-medium">
                            <Star size={14} className="fill-current" /> {doc.rating || 5.0}
                          </div>
                        </div>
                        
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{doc.introduction}</p>
                        
                        <div className="flex flex-wrap gap-2 mb-4">
                           {doc.services?.slice(0, 3).map((svc, i) => (
                             <span key={i} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">{svc}</span>
                           ))}
                        </div>

                        <div className="flex justify-between items-center border-t pt-4 mt-auto">
                          <div className="text-sm">
                             <span className="text-gray-500">Giá khám: </span>
                             <span className="font-bold text-gray-900">
                               {doc.price ? `${doc.price.toLocaleString('vi-VN')}đ` : 'Liên hệ'}
                             </span>
                          </div>
                          <Link to={`/doctor/${doc._id || doc.id}`} className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-md font-medium text-sm transition-colors">
                            Đặt lịch
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-20 bg-white rounded-lg border border-dashed border-gray-300">
                    <Stethoscope className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">Không tìm thấy bác sĩ phù hợp</h3>
                    <p className="text-gray-500">Vui lòng thử thay đổi từ khóa hoặc bộ lọc tìm kiếm.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Search;