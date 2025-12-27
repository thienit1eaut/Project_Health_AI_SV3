
import React from 'react';
import { MOCK_ARTICLES } from '../constants';
import { Link } from 'react-router-dom';
import { Search, ChevronRight, Tag, Clock, User } from 'lucide-react';

const Blog: React.FC = () => {
  const featuredArticle = MOCK_ARTICLES[0];
  const recentArticles = MOCK_ARTICLES.slice(1);
  const categories = ["Sống khỏe", "Tim mạch", "Nhi khoa", "Dinh dưỡng", "Mẹ & Bé", "Y học thường thức"];
  const tags = ["covid-19", "vaccine", "giảm cân", "tiểu đường", "ung thư", "stress"];

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Blog Hero / Featured Post */}
      <section className="bg-white border-b border-gray-200">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
               <div className="order-2 md:order-1">
                  <span className="text-teal-600 font-bold uppercase tracking-wider text-sm mb-2 block">{featuredArticle.category}</span>
                  <Link to={`/blog/${featuredArticle.id}`}>
                      <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4 leading-tight hover:text-teal-800 cursor-pointer">
                        {featuredArticle.title}
                      </h1>
                  </Link>
                  <p className="text-gray-600 text-lg mb-6 leading-relaxed">
                    {featuredArticle.summary}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                     <span className="flex items-center gap-1"><User size={16}/> {featuredArticle.author}</span>
                     <span className="flex items-center gap-1"><Clock size={16}/> {featuredArticle.date}</span>
                  </div>
                  <Link to={`/blog/${featuredArticle.id}`} className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-md font-medium transition-colors inline-block">
                     Đọc tiếp
                  </Link>
               </div>
               <div className="order-1 md:order-2">
                  <div className="rounded-xl overflow-hidden shadow-lg transform hover:scale-[1.02] transition-transform">
                     <img src={featuredArticle.image} alt={featuredArticle.title} className="w-full h-80 object-cover" />
                  </div>
               </div>
            </div>
         </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
         <div className="flex flex-col lg:flex-row gap-12">
            
            {/* Main Content: Article List */}
            <div className="lg:w-2/3">
               <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 border-l-4 border-teal-600 pl-3">Bài viết mới nhất</h2>
                  <div className="flex gap-2">
                     <button className="px-3 py-1 text-sm bg-teal-600 text-white rounded-full">Tất cả</button>
                     <button className="px-3 py-1 text-sm bg-white text-gray-600 border border-gray-200 rounded-full hover:bg-gray-50">Phổ biến</button>
                  </div>
               </div>

               <div className="space-y-8">
                  {recentArticles.map((art) => (
                     <article key={art.id} className="flex flex-col md:flex-row gap-6 bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100">
                        <div className="md:w-1/3 flex-shrink-0">
                           <img src={art.image} alt={art.title} className="w-full h-48 md:h-full object-cover rounded-lg" />
                        </div>
                        <div className="flex-1 flex flex-col justify-center">
                           <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs font-bold text-teal-600 bg-teal-50 px-2 py-1 rounded uppercase">{art.category}</span>
                              <span className="text-xs text-gray-400">{art.date}</span>
                           </div>
                           <Link to={`/blog/${art.id}`}>
                              <h3 className="text-xl font-bold text-gray-900 mb-2 hover:text-teal-600 cursor-pointer line-clamp-2">
                                 {art.title}
                              </h3>
                           </Link>
                           <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                              {art.summary}
                           </p>
                           <Link to={`/blog/${art.id}`} className="text-teal-600 font-medium text-sm flex items-center hover:underline mt-auto">
                              Đọc chi tiết <ChevronRight size={16} />
                           </Link>
                        </div>
                     </article>
                  ))}
                  
                  {/* Mock content filler to make page look fuller */}
                  <article className="flex flex-col md:flex-row gap-6 bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 opacity-75">
                        <div className="md:w-1/3 flex-shrink-0 bg-gray-200 rounded-lg h-48 flex items-center justify-center text-gray-400">
                           <img src="https://picsum.photos/id/1015/400/250" className="w-full h-full object-cover rounded-lg"/>
                        </div>
                        <div className="flex-1 flex flex-col justify-center">
                           <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded uppercase">Thần kinh</span>
                              <span className="text-xs text-gray-400">18/05/2024</span>
                           </div>
                           <h3 className="text-xl font-bold text-gray-900 mb-2 hover:text-teal-600 cursor-pointer">
                              Mất ngủ kéo dài: Nguyên nhân và cách khắc phục tại nhà
                           </h3>
                           <p className="text-gray-600 text-sm mb-4">
                              Giấc ngủ đóng vai trò quan trọng trong việc phục hồi sức khỏe. Tìm hiểu ngay những mẹo nhỏ giúp bạn ngủ ngon hơn.
                           </p>
                           <Link to="#" className="text-teal-600 font-medium text-sm flex items-center hover:underline mt-auto">
                              Đọc chi tiết <ChevronRight size={16} />
                           </Link>
                        </div>
                     </article>
               </div>

               <div className="mt-10 text-center">
                  <button className="border border-gray-300 bg-white text-gray-700 px-6 py-2 rounded-full font-medium hover:bg-gray-50 transition-colors">
                     Xem thêm bài viết
                  </button>
               </div>
            </div>

            {/* Sidebar */}
            <div className="lg:w-1/3 space-y-8">
               
               {/* Search Widget */}
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-gray-900 mb-4">Tìm kiếm</h3>
                  <div className="relative">
                     <input 
                        type="text" 
                        placeholder="Tìm bài viết, bệnh lý..." 
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                     />
                     <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                  </div>
               </div>

               {/* Categories Widget */}
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-gray-900 mb-4 border-b pb-2">Danh mục</h3>
                  <ul className="space-y-2">
                     {categories.map((cat, idx) => (
                        <li key={idx}>
                           <Link to="#" className="flex justify-between items-center text-gray-600 hover:text-teal-600 py-1 transition-colors group">
                              <span>{cat}</span>
                              <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full group-hover:bg-teal-50 group-hover:text-teal-600">
                                 {Math.floor(Math.random() * 50) + 1}
                              </span>
                           </Link>
                        </li>
                     ))}
                  </ul>
               </div>

               {/* Tags Widget */}
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-gray-900 mb-4 border-b pb-2 flex items-center gap-2">
                     <Tag size={18} className="text-teal-600" /> Từ khóa nổi bật
                  </h3>
                  <div className="flex flex-wrap gap-2">
                     {tags.map((tag, idx) => (
                        <span key={idx} className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm hover:bg-teal-600 hover:text-white cursor-pointer transition-colors">
                           #{tag}
                        </span>
                     ))}
                  </div>
               </div>

               {/* Newsletter Widget */}
               <div className="bg-teal-600 p-6 rounded-xl shadow-lg text-white text-center">
                  <h3 className="font-bold text-lg mb-2">Đăng ký nhận tin</h3>
                  <p className="text-teal-100 text-sm mb-4">Nhận những bài viết sức khỏe bổ ích hàng tuần.</p>
                  <input type="email" placeholder="Email của bạn" className="w-full px-4 py-2 rounded-md text-gray-900 mb-3 focus:outline-none" />
                  <button className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-2 rounded-md transition-colors">
                     Đăng ký ngay
                  </button>
               </div>

            </div>
         </div>
      </div>
    </div>
  );
};

export default Blog;
