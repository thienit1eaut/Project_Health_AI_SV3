
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MOCK_ARTICLES } from '../constants';
import { Article } from '../types';
import { Calendar, User, Tag, ArrowLeft, Share2, Facebook, Twitter, Linkedin } from 'lucide-react';

const ArticleDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [article, setArticle] = useState<Article | null>(null);

  useEffect(() => {
    // Giả lập fetch API lấy chi tiết bài viết
    const found = MOCK_ARTICLES.find(a => a.id === id);
    if (found) {
        setArticle(found);
    }
    window.scrollTo(0, 0);
  }, [id]);

  if (!article) {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center">
            <h2 className="text-xl font-bold text-gray-700">Không tìm thấy bài viết</h2>
            <Link to="/blog" className="mt-4 text-teal-600 hover:underline flex items-center gap-2">
                <ArrowLeft size={16}/> Quay lại Blog
            </Link>
        </div>
    );
  }

  // Mock nội dung chi tiết (vì data hiện tại chỉ có summary)
  const mockContent = (
    <div className="space-y-6 text-gray-700 leading-relaxed">
        <p className="first-letter:text-5xl first-letter:font-bold first-letter:text-teal-600 first-letter:float-left first-letter:mr-3">
            Sức khỏe là vốn quý giá nhất của con người. Trong bối cảnh hiện đại, việc duy trì một lối sống lành mạnh không chỉ giúp chúng ta phòng tránh bệnh tật mà còn nâng cao chất lượng cuộc sống.
        </p>
        <h3 className="text-2xl font-bold text-gray-900 mt-8">Tại sao vấn đề này lại quan trọng?</h3>
        <p>
            Theo các nghiên cứu mới nhất từ Tổ chức Y tế Thế giới (WHO), các bệnh không lây nhiễm như tim mạch, tiểu đường đang có xu hướng trẻ hóa. Nguyên nhân chủ yếu đến từ thói quen sinh hoạt ít vận động và chế độ dinh dưỡng mất cân bằng.
        </p>
        <img 
            src={`https://picsum.photos/seed/${article.id}/800/400`} 
            alt="Minh họa nội dung" 
            className="w-full h-auto rounded-lg shadow-md my-6"
        />
        <h3 className="text-2xl font-bold text-gray-900 mt-8">5 Lời khuyên từ chuyên gia</h3>
        <ul className="list-disc pl-6 space-y-2">
            <li><strong>Chế độ ăn uống:</strong> Tăng cường rau xanh, giảm đường và muối.</li>
            <li><strong>Vận động:</strong> Dành ít nhất 30 phút mỗi ngày để tập thể dục.</li>
            <li><strong>Giấc ngủ:</strong> Ngủ đủ 7-8 tiếng mỗi đêm để cơ thể phục hồi.</li>
            <li><strong>Tinh thần:</strong> Thực hành thiền hoặc yoga để giảm căng thẳng.</li>
            <li><strong>Khám định kỳ:</strong> Kiểm tra sức khỏe 6 tháng/lần để phát hiện sớm các bất thường.</li>
        </ul>
        <div className="bg-teal-50 border-l-4 border-teal-600 p-4 my-6 italic text-gray-700">
            "Hãy chăm sóc cơ thể của bạn, đó là nơi duy nhất bạn phải sống." - Jim Rohn
        </div>
        <p>
            Hy vọng với những chia sẻ trên, bạn sẽ có thêm động lực để xây dựng một lối sống lành mạnh hơn ngay từ hôm nay.
        </p>
    </div>
  );

  return (
    <div className="bg-white min-h-screen pb-16">
        {/* Header Image with Overlay */}
        <div className="relative h-96 w-full">
            <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black bg-opacity-50"></div>
            <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 text-white max-w-7xl mx-auto">
                <Link to="/blog" className="inline-flex items-center gap-2 text-teal-300 hover:text-white mb-4 transition-colors">
                    <ArrowLeft size={16} /> Quay lại danh sách
                </Link>
                <div className="flex items-center gap-4 text-sm mb-3 opacity-90">
                    <span className="bg-teal-600 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider">{article.category}</span>
                    <span className="flex items-center gap-1"><Calendar size={14}/> {article.date}</span>
                </div>
                <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4">{article.title}</h1>
                <div className="flex items-center gap-2 text-sm">
                    <div className="w-8 h-8 bg-gray-300 rounded-full overflow-hidden">
                        <img src={`https://ui-avatars.com/api/?name=${article.author}&background=random`} alt={article.author} />
                    </div>
                    <span>Tác giả: <strong>{article.author}</strong></span>
                </div>
            </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* Main Content */}
            <div className="lg:col-span-2">
                {mockContent}

                {/* Tags & Share */}
                <div className="mt-12 pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Tag size={18} className="text-gray-400" />
                        <span className="font-semibold text-gray-700 mr-2">Tags:</span>
                        <div className="flex gap-2">
                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs cursor-pointer hover:bg-teal-100">y tế</span>
                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs cursor-pointer hover:bg-teal-100">sức khỏe</span>
                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs cursor-pointer hover:bg-teal-100">đời sống</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="font-semibold text-gray-700 flex items-center gap-2"><Share2 size={18}/> Chia sẻ:</span>
                        <button className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700"><Facebook size={16}/></button>
                        <button className="p-2 bg-sky-500 text-white rounded-full hover:bg-sky-600"><Twitter size={16}/></button>
                        <button className="p-2 bg-blue-800 text-white rounded-full hover:bg-blue-900"><Linkedin size={16}/></button>
                    </div>
                </div>
            </div>

            {/* Sidebar (Related Articles) */}
            <div className="lg:col-span-1 space-y-8">
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                    <h3 className="font-bold text-gray-900 mb-6 pb-2 border-b border-gray-200">Bài viết liên quan</h3>
                    <div className="space-y-6">
                        {MOCK_ARTICLES.filter(a => a.id !== article.id).map(rel => (
                            <div key={rel.id} className="flex gap-4 group cursor-pointer" onClick={() => window.location.href = `#/blog/${rel.id}`}>
                                <img src={rel.image} alt={rel.title} className="w-20 h-20 object-cover rounded-md flex-shrink-0" />
                                <div>
                                    <h4 className="font-medium text-gray-900 text-sm group-hover:text-teal-600 leading-snug mb-1 line-clamp-2">{rel.title}</h4>
                                    <span className="text-xs text-gray-500">{rel.date}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-gradient-to-br from-teal-500 to-blue-600 p-8 rounded-xl text-white text-center">
                    <h3 className="font-bold text-xl mb-3">Bạn cần tư vấn?</h3>
                    <p className="text-teal-100 text-sm mb-6">Đặt lịch khám ngay với các bác sĩ chuyên khoa hàng đầu.</p>
                    <Link to="/search" className="inline-block bg-white text-teal-600 font-bold py-3 px-6 rounded-md shadow hover:bg-gray-100 transition-colors">
                        Tìm bác sĩ ngay
                    </Link>
                </div>
            </div>

        </div>
    </div>
  );
};

export default ArticleDetail;
