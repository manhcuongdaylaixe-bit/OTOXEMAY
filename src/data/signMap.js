const signMap = {
  'P.101': {
    name: 'Đường cấm',
    des: 'Biển báo đường cấm tất cả các loại phương tiện tham gia giao thông đi lại cả hai hướng, trừ xe ưu tiên theo luật định.',
  },
  'P.102': {
    name: 'Cấm đi ngược chiều',
    des: 'Biển báo đường cấm tất cả các loại phương tiện tham gia giao thông đi vào theo chiều đặt biển.',
  },
  'P.103a': {
    name: 'Cấm ô tô',
    des: 'Biển báo đường cấm tất cả các loại xe cơ giới kể cả mô tô 3 bánh có thùng đi qua, trừ xe mô tô 2 bánh, xe gắn máy (kể cả xe máy điện) và các xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'P.103b': {
    name: 'Cấm ô tô rẽ phải',
    des: 'Biển báo đường cấm xe ô tô rẽ phải ( kể cả xe mô tô ba bánh), trừ các xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'P.103c': {
    name: 'Cấm ô tô rẽ trái',
    des: 'Biển báo đường cấm xe ô tô rẽ trái và cũng không được phép quay đầu xe, trừ các xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'P.104': {
    name: 'Cấm mô tô',
    des: 'Biển báo đường cấm tất cả các loại mô tô đi qua, trừ các loại xe mô tô được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'P.105': {
    name: 'Cấm ô tô và mô tô',
    des: 'Biển báo đường cấm tất cả xe cơ giới và xe mô tô đi qua trừ xe gắn máy và xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'P.106a': {
    name: 'Cấm ô tô tải',
    des: 'Biển báo đường cấm tất cả các loại xe ô tô tải trừ các xe được ưu tiên theo Luật Giao thông đường bộ, hiệu lực cấm đối với cả máy kéo và xe máy chuyên dùng.',
  },
  'P.106b': {
    name: 'Cấm ô tô tải theo trọng lượng',
    des: 'Trọng lượng được tính theo tấn ghi trên biển (trọng lượng hàng hoá được phép chở)',
  },
  'P.106c': {
    name: 'Cấm ô tô tải chở hàng nguy hiểm',
    des: 'Biển báo P.106c đường cấm tất cả các loại xe ô tô tải chở hàng nguy hiểm.',
  },
  'P.107': {
    name: 'Cấm ô tô khách và ô tô tải',
    des: 'Biển báo đường cấm xe ô tô khách và các loại xe ô tô tải, kể cả máy kéo và xe máy chuyên dùng đi qua, trừ các xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'P.107a': {
    name: 'Cấm ô tô khách',
    des: 'Biển báo đường cấm ôtô chở khách đi qua trừ các xe ưu tiên theo quy định. Biển này không cấm xe buýt.',
  },
  'P.107b': {
    name: 'Cấm xe taxi',
    des: 'Biển báo đường cấm ôtô taxi đi lại. Trường hợp cấm xe ôtô taxi theo giờ thì đặt biển phụ ghi giờ cấm.',
  },
  'P.108': {
    name: 'Cấm ôtô kéo rơ moóc',
    des: 'Biển báo đường cấm tất cả các loại xe cơ giới kéo theo rơ moóc kể cả xe mô tô, máy kéo, xe ô tô khách kéo theo rơ moóc đi qua, trừ loại xe ô tô sơ mi rơ moóc và các xe được ưu tiên theo Luật Giao thông đường bộ (có kéo theo rơ moóc).',
  },
  'P.108a': {
    name: 'Cấm xe sơ-mi rơ-moóc',
    des: 'Biển báo đường cấm các loại xe sơ-mi-rơ-moóc và các xe kéo rơ- moóc trừ các xe được ưu tiên (có dạng xe sơ-mi-rơ-moóc hoặc có kéo theo rơ-moóc) theo quy định.',
  },
  'P.109': {
    name: 'Cấm máy kéo',
    des: 'Biển báo đường cấm tất cả các loại máy kéo, kể cả máy kéo bánh hơi và bánh xích đi qua.',
  },
  'P.110a': {
    name: 'Cấm xe đạp',
    des: 'Biển báo đường cấm xe đạp đi qua. Biển không có giá trị cấm những người dắt xe đạp.',
  },
  'P.110b': {
    name: 'Cấm xe đạp thồ',
    des: 'Biển báo đường cấm xe đạp thồ đi qua. Biển không có giá trị cấm người dắt loại xe này.',
  },
  'P.111a': {
    name: 'Cấm xe gắn máy',
    des: 'Biển báo đường cấm xe gắn máy đi qua. Biển không có giá trị cấm đối với xe đạp.',
  },
  'P.111b': {
    name: 'Cấm xe ba bánh loại có động cơ',
    des: 'Để báo đường cấm xe ba bánh loại có động cơ như xe lam, xe xích lô máy, xe lôi máu, v.v…',
  },
  'P.111c': {
    name: 'Cấm xe xích lô máy',
    des: '',
  },
  'P.111d': {
    name: 'Cấm xe ba bánh loại không có động cơ',
    des: 'Để báo đường cấm xe ba bánh loại không có động cơ như xe xích lô, xe lôi đạp, v.v…',
  },
  'P.112': {
    name: 'Cấm người đi bộ',
    des: 'Biển báo đường cấm người đi bộ qua lại.',
  },
  'P.113': {
    name: 'Cấm xe người kéo, đẩy',
    des: 'Biển báo đường cấm xe người kéo đẩy đi qua. Biển không có giá trị cấm những xe nôi của trẻ em và phương tiện chuyên dùng để đi lại của những người khuyết tật.',
  },
  'P.114': {
    name: 'Cấm xe súc vật kéo',
    des: 'Biển báo đường cấm súc vậtấtt vận tải hàng hóa hoặc hành khách dù kéo xe hay chở trên lưng đi qua.',
  },
  'P.115': {
    name: 'Hạn chế trọng lượng xe',
    des: 'Biển báo đường cấm các loại phương tiện giao thông đường bộ kể cả các xe được ưu tiên theo Luật Giao thông đường bộ có trọng lượng toàn bộ (cả xe và hàng) vượt quá trị số ghi trên biển tính bằng tấn đi qua.',
  },
  'P.116': {
    name: 'Hạn chế trọng lượng trên trục xe',
    des: 'Biển báo đường cấm các loại phương tiện giao thông đường bộ, kể cả các xe được ưu tiên theo Luật Giao thông đường bộ có trọng lượng toàn bộ (cả xe và hàng) phân bố trên một trục bất kỳ của xe vượt quá trị số ghi trên biển tính bằng tấn đi qua.',
  },
  'P.117': {
    name: 'Hạn chế chiều cao',
    des: 'Biển có hiệu lực cấm các loại phương tiện giao thông đường bộ đi qua, kể cả các xe được ưu tiên theo Luật Giao thông đường bộ có chiều cao (tính đến điểm cao nhất cả xe và hàng hóa) vượt quá trị số ghi trên biển tính bằng mét đi qua.',
  },
  'P.118': {
    name: 'Hạn chế chiều ngang',
    des: 'Biển có hiệu lực cấm các loại phương tiện giao thông đường bộ kể cả các xe được ưu tiên theo Luật Giao thông đường bộ có chiều ngang (cả xe và hàng hóa) vượt quá trị số ghi trên Biển tính bằng mét đi qua.',
  },
  'P.119': {
    name: 'Hạn chế chiều dài ô tô',
    des: 'Biển báo đường cấm các loại xe (cơ giới và thô sơ), kể cả các xe được ưu tiên theo Luật Giao thông đường bộ, có độ dài toàn bộ (cả xe và hàng) vượt quá trị số ghi trên biển tính bằng mét đi qua.',
  },
  'P.120': {
    name: 'Hạn chế chiều dài ô tô kéo moóc',
    des: 'Biển báo đường cấm các loại phương tiện giao thông đường bộ kéo theo rơ moóc kể cả ô tô sơ mi rơ moóc và các xe được ưu tiên theo Luật Giao thông đường bộ kéo theo rơ moóc có độ dài toàn bộ (cả xe, rơ moóc và hàng) vượt quá trị số ghi trên biển đi qua.',
  },
  'P.121': {
    name: 'Cự ly tối thiểu giữa hai xe',
    des: 'Biển báo xe ô tô phải đi cách nhau một khoảng tối thiểu. Biển có hiệu lực cấm các xe ô tô không được đi cách nhau với cự ly nhỏ hơn trị số ghi trên biển tính bằng mét, kể cả các xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'P.123a': {
    name: 'Cấm rẽ trái',
    des: 'Biển báo đường cấm các loại phương tiện giao thông đường bộ (xe cơ giới và xe thô sơ) rẽ trái, trừ các xe được ưu tiên theo Luật Giao thông đường bộ. Biển không có giá trị cấm quay đầu xe.',
  },
  'P.123b': {
    name: 'Cấm rẽ phải',
    des: 'Biển báo đường cấm các loại phương tiện giao thông đường bộ (xe cơ giới và xe thô sơ) rẽ phải, trừ các xe được ưu tiên theo Luật Giao thông đường bộ. Biển không có giá trị cấm quay đầu xe.',
  },
  'P.124a1': {
    name: 'Cấm quay đầu xe',
    des: 'Biển báo đường cấm các loại phương tiện giao thông đường bộ quay đầu xe theo kiểu chữ U, trừ các xe được ưu tiên theo Luật Giao thông đường bộ. Biển không có giá trị cấm rẽ trái để sang hướng đường khác.',
  },
  'P.124b': {
    name: 'Cấm ô tô quay đầu',
    des: 'Biển báo đường cấm xe ô tô và xe mô tô 3 bánh quay đầu xe theo kiểu chữ U, trừ các xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'P.124c': {
    name: 'Cấm rẽ trái và quay đầu xe',
    des: 'Biển báo cấm các loại xe rẽ trái đồng thời cấm quay đầu, trừ các xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'P.124d': {
    name: 'Cấm rẽ phải và quay đầu xe',
    des: 'Biển báo cấm các loại xe rẽ phải đồng thời cấm quay đầu, trừ các xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'P.124e': {
    name: 'Cấm ô tô rẽ trái và quay xe',
    des: 'Biển báo cấm xe ôtô rẽ trái và đồng thời cấm quay đầu phải, trừ các xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'P.124f': {
    name: 'Cấm ô tô rẽ phải và quay xe',
    des: 'Biển báo cấm xe ôtô rẽ phải và đồng thời cấm quay đầu phải, trừ các xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'P.125': {
    name: 'Cấm vượt',
    des: 'Biển có hiệu lực cấm tất cả các loại xe cơ giới vượt nhau, kể cả các xe được ưu tiên theo Luật Giao thông đường bộ. được phép vượt xe mô tô 2 bánh, xe gắn máy.\u000bBiển hết hiệu lực cấm khi có biển số DP.133 “Hết cấm vượt” hoặc đến chỗ có biển số DP.135 “Hết tất cả các lệnh cấm” nếu đồng thời có nhiều biển cấm khác hết tác dụng.',
  },
  'P.126': {
    name: 'Cấm ôtô tải vượt',
    des: 'Biển có hiệu lực cấm các loại ôtô tải có khối lượng chuyên chở (theo Giấy chứng nhận kiểm định an toàn kỹ thuật và bảo vệ môi trường phương tiện giao thông cơ giới đường bộ) lớn hơn 3.500 kg (3,5 tấn) kể cả các xe được ưu tiên theo quy định vượt xe cơ giới khác. được phép vượt xe máy 2 bánh, xe gắn máy. Biển không có giá trị cấm các loại xe cơ giới khác vượt nhau và vượt xe ô tô tải.',
  },
  'P.127': {
    name: 'Tốc độ tối đa cho phép',
    des: 'Biển có hiệu lực cấm tất cả các loại xe cơ giới đường bộ chạy với tốc độ tối đa vượt quá trị số ghi trên Biển (tính bằng km/h), trừ các xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'P.127a': {
    name: 'Tốc độ tối đa cho phép về ban đêm',
    des: 'Biển có hiệu lực cấm tất cả các loại xe cơ giới đường bộ chạy ban đêm với tốc độ tối đa vượt quá trị số ghi trên biển (tính bằng km/h), trừ một số trường hợp ưu tiên được quy định.',
  },
  'P.127b': {
    name: 'Tốc độ tối đa trên từng làn đường',
    des: 'Biển ghép tốc độ tối đa cho phép trên từng làn đường',
  },
  'P.127c': {
    name: 'Tốc độ tối đa phương tiện trên từng làn đường',
    des: 'Biển ghép tốc độ tối đa cho phép theo phương tiện, trên từng làn đường',
  },
  'DP.127a': {
    name: 'Biển hết tốc độ tối đa cho phép theo biển ghép',
    des: 'Đến hết đoạn đường tốc độ tối đa cho phép theo biển ghép số P.127b, P.127c, đặt biển số DP.127 “Biển hết tốc độ tối đa cho phép theo biển ghép” tương ứng với các phương án tổ chức giao thông. ',
  },
  'DP.127b': {
    name: 'Biển hết tốc độ tối đa cho phép theo biển ghép',
    des: 'Đến hết đoạn đường tốc độ tối đa cho phép theo biển ghép số P.127b, P.127c, đặt biển số DP.127 “Biển hết tốc độ tối đa cho phép theo biển ghép” tương ứng với các phương án tổ chức giao thông. ',
  },
  'DP.127c': {
    name: 'Biển hết tốc độ tối đa cho phép theo biển ghép',
    des: 'Đến hết đoạn đường tốc độ tối đa cho phép theo biển ghép số P.127b, P.127c, đặt biển số DP.127 “Biển hết tốc độ tối đa cho phép theo biển ghép” tương ứng với các phương án tổ chức giao thông. ',
  },
  'P.128': {
    name: 'Cấm bóp còi',
    des: 'Biển báo cấm các loại xe cơ giới sử dụng còi.',
  },
  'P.129': {
    name: 'Kiểm tra',
    des: 'Biển báo nơi đặt trạm kiểm tra, các loại phương tiện vận tải qua đó phải dừng lại để làm thủ tục kiểm tra, kiểm soát theo quy định.',
  },
  'P.130': {
    name: 'Cấm dừng và đỗ xe',
    des: 'Biển có hiệu lực cấm các loại xe cơ giới đường bộ dừng và đỗ lại ở phía đường có đặt biển,',
  },
  'P.131a': {
    name: 'Cấm đỗ xe',
    des: 'Biển số 131a có hiệu lực cấm các loại xe cơ giới đỗ ở phía đường có đặt biển vào bất kể ngày nào.',
  },
  'P.131b': {
    name: 'Cấm đỗ xe ngày lẻ',
    des: 'Biển có hiệu lực cấm các loại xe cơ giới đỗ ở phía đường có đặt biển vào những ngày lẻ.',
  },
  'P.131c': {
    name: 'Cấm đỗ xe ngày chẵn',
    des: 'Biển có hiệu lực cấm các loại xe cơ giới đỗ ở phía đường có đặt biển vào những ngày chẵn.',
  },
  'P.132': {
    name: 'Nhường đường cho xe ngược chiều qua đường hẹp',
    des: 'Biển báo cho các loại phương tiện giao thông đường bộ (cơ giới và thô sơ), kể cả các xe được ưu tiên theo Luật Giao thông đường bộ đi theo chiều nhìn thấy biển phải nhường đường cho các loại xe cơ giới đi theo chiều ngược lại khi đi qua các đoạn đường và cầu hẹp.',
  },
  'DP.133': {
    name: 'Hết cấm vượt',
    des: 'Biển báo cho người lái xe biết hiệu lực của biển số P.125 “Cấm vượt” và biển số P.126 “Cấm ô tô tải vượt” hết tác dụng.',
  },
  'DP.134': {
    name: 'Hết hạn chế tốc độ tối đa',
    des: 'Biển báo cho người lái xe biết hiệu lực của biển số P.127 “Hạn chế tốc độ tối đa” hết tác dụng. Kể từ biển này, các xe được phép chạy với tốc độ tối đa đã quy định trong Luật Giao thông đường bộ.',
  },
  'DP.135': {
    name: 'Hết tất cả các lệnh cấm',
    des: 'Biển báo cho người lái xe biết hiệu lực của biển số P.121 “Cự ly tối thiểu giữa hai xe” và các biển từ biển số P.125 đến P.131 (a, b, c) được đặt trước đó cùng hết tác dụng.',
  },
  'P.136': {
    name: 'Cấm đi thẳng',
    des: 'Biển được đặt trước nơi đường giao nhau và có hiệu lực cấm tất cả các loại phương tiện giao thông đường bộ (cơ giới và thô sơ) đi thẳng ở nơi đường giao nhau.',
  },
  'P.137': {
    name: 'Cấm rẽ trái và rẽ phải',
    des: 'Biển được đặt trước nơi đường giao nhau và có hiệu lực cấm tất cả các loại phương tiện giao thông đường bộ (cơ giới và thô sơ) rẽ trái và rẽ phải ở nơi đường giao nhau.',
  },
  'P.138': {
    name: 'Cấm đi thẳng và rẽ trái',
    des: 'Biển được đặt trước nơi đường giao nhau và có hiệu lực cấm tất cả các loại phương tiện giao thông đường bộ (cơ giới và thô sơ) đi thẳng và rẽ trái ở nơi đường giao nhau.',
  },
  'P.139': {
    name: 'Cấm đi thẳng và rẽ phải',
    des: 'Biển được đặt trước nơi đường giao nhau và có hiệu lực cấm tất cả các loại phương tiện giao thông đường bộ (cơ giới và thô sơ) đi thẳng và rẽ phải ở nơi đường giao nhau.',
  },
  'P.140': {
    name: 'Cấm xe công nông và các loại xe tương tự',
    des: 'Biển báo đường cấm tất cả các loại xe công nông và các loại xe tương tự đi qua.',
  },
  'W.201a': {
    name: 'Chỗ ngoặt nguy hiểm bên trái',
    des: 'Biển báo đường sắp đến chỗ ngoặt nguy hiểm.',
  },
  'W.201b': {
    name: 'Chỗ ngoặt nguy hiểm bên phải',
    des: 'Biển báo đường sắp đến chỗ ngoặt nguy hiểm.',
  },
  'W.201c': {
    name: 'Chỗ ngoặt nguy hiểm có nguy cơ lật bên phải',
    des: 'Biển số W.201c chỗ ngoặt nguy hiểm có nguy cơ lật xe bên phải khi đường cong vòng sang trái.',
  },
  'W.201d': {
    name: 'Chỗ ngoặt nguy hiểm có nguy cơ lật bên trái',
    des: 'Biển số W.201d chỗ ngoặt nguy hiểm có nguy cơ lật xe bên trái khi đường cong vòng bên phải.',
  },
  'W.202a': {
    name: 'Nhiều chỗ ngoặt nguy hiểm liên tiếp',
    des: 'Biển báo sắp đến đoạn đường ngoặt liên tiếp (có từ 3 đoạn cong ngược chiều nhau) rất nguy hiểm, người lái xe cần giảm tốc độ.',
  },
  'W.202b': {
    name: 'Nhiều chỗ ngoặt nguy hiểm liên tiếp',
    des: 'Biển báo sắp đến đoạn đường ngoặt liên tiếp (có từ 3 đoạn cong ngược chiều nhau) rất nguy hiểm, người lái xe cần giảm tốc độ.',
  },
  'W.203a': {
    name: 'Đường bị hẹp cả hai bên',
    des: 'Biển báo sắp đến chỗ một đoạn đường bị hẹp đột ngột.',
  },
  'W.203b': {
    name: 'Đường bị hẹp bên trái',
    des: 'Biển báo sắp đến chỗ một đoạn đường bị hẹp đột ngột.',
  },
  'W.203c': {
    name: 'Đường bị hẹp bên phải',
    des: 'Biển báo sắp đến chỗ một đoạn đường bị hẹp đột ngột.',
  },
  'W.204': {
    name: 'Đường hai chiều',
    des: 'Biển báo hiệu sắp đến đoạn đường chỉ có một làn đường mà tạm thời (đường do sửa chữa hoặc có trở ngại ở một phía đường mà phải tổ chức đi lại cho phương tiện cả hai chiều trên phía đường còn lại) hay thường xuyên các chiều xe đi và về vẫn phải dùng chung. Khi qua đoạn đường này, lái xe cần thận trọng với xe phía chiều ngược lại.',
  },
  'W.205a': {
    name: 'Nơi giao nhau của đường đồng cấp',
    des: 'Biển báo hiệu sắp đến nơi giao nhau của các tuyến đường cùng cấp (không có đường nào ưu tiên) trên cùng một mặt bằng.',
  },
  'W.205b': {
    name: 'Nơi giao nhau của đường đồng cấp',
    des: 'Biển báo hiệu sắp đến nơi giao nhau của các tuyến đường cùng cấp (không có đường nào ưu tiên) trên cùng một mặt bằng.',
  },
  'W.205c': {
    name: 'Nơi giao nhau của đường đồng cấp',
    des: 'Biển báo hiệu sắp đến nơi giao nhau của các tuyến đường cùng cấp (không có đường nào ưu tiên) trên cùng một mặt bằng.',
  },
  'W.205d': {
    name: 'Nơi giao nhau của đường đồng cấp',
    des: 'Biển báo hiệu sắp đến nơi giao nhau của các tuyến đường cùng cấp (không có đường nào ưu tiên) trên cùng một mặt bằng.',
  },
  'W.205e': {
    name: 'Nơi giao nhau của đường đồng cấp',
    des: 'Biển báo hiệu sắp đến nơi giao nhau của các tuyến đường cùng cấp (không có đường nào ưu tiên) trên cùng một mặt bằng.',
  },
  'W.206': {
    name: 'Giao nhau chạy theo vòng xuyến',
    des: 'Biển báo hiệu nơi giao nhau có bố trí đảo an toàn ở giữa điểm giao, các loại xe qua điểm giao vòng trái phải đi vòng xuyến qua đảo an toàn.',
  },
  'W.207a': {
    name: 'Giao nhau với đường không ưu tiên',
    des: 'Biển báo hiệu đường ưu tiên sắp đến nơi giao nhau với đường không ưu tiên.',
  },
  'W.207b': {
    name: 'Giao nhau với đường không ưu tiên',
    des: 'Biển báo hiệu đường ưu tiên sắp đến nơi giao nhau với đường không ưu tiên.',
  },
  'W.207c': {
    name: 'Giao nhau với đường không ưu tiên',
    des: 'Biển báo hiệu đường ưu tiên sắp đến nơi giao nhau với đường không ưu tiên.',
  },
  'W.207d': {
    name: 'Giao nhau với đường không ưu tiên',
    des: 'Biển báo hiệu đường ưu tiên sắp đến nơi giao nhau với đường không ưu tiên.',
  },
  'W.207e': {
    name: 'Giao nhau với đường không ưu tiên',
    des: 'Biển báo hiệu đường ưu tiên sắp đến nơi giao nhau với đường không ưu tiên.',
  },
  'W.207f': {
    name: 'Giao nhau với đường không ưu tiên',
    des: 'Biển báo hiệu đường ưu tiên sắp đến nơi giao nhau với đường không ưu tiên.',
  },
  'W.207g': {
    name: 'Giao nhau với đường không ưu tiên',
    des: 'Biển báo hiệu đường ưu tiên sắp đến nơi giao nhau với đường không ưu tiên.',
  },
  'W.207h': {
    name: 'Giao nhau với đường không ưu tiên',
    des: 'Biển báo hiệu đường ưu tiên sắp đến nơi giao nhau với đường không ưu tiên.',
  },
  'W.207i': {
    name: 'Giao nhau với đường không ưu tiên',
    des: 'Biển báo hiệu đường ưu tiên sắp đến nơi giao nhau với đường không ưu tiên.',
  },
  'W.207k': {
    name: 'Giao nhau với đường không ưu tiên',
    des: 'Biển báo hiệu đường ưu tiên sắp đến nơi giao nhau với đường không ưu tiên.',
  },
  'W.207l': {
    name: 'Giao nhau với đường không ưu tiên',
    des: 'Biển báo hiệu đường ưu tiên sắp đến nơi giao nhau với đường không ưu tiên.',
  },
  'W.208': {
    name: 'Giao nhau với đường ưu tiên',
    des: 'Biển báo hiệu đường không đươc ưu tiên sắp đến nơi giao nhau với đường ưu tiên (biển được đặt trên đường không ưu tiên). Các xe đi trên đường có đặt biển này phải nhường đường cho xe đi trên đường ưu tiên khi qua nơi giao nhau, trừ các loại xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'W.209': {
    name: 'Giao nhau có tín hiệu đèn',
    des: 'Biển báo hiệu nơi giao nhau có sự điều khiển giao thông bằng tín hiệu đèn.',
  },
  'W.210': {
    name: 'Giao nhau với đường sắt có rào chắn',
    des: 'Biển báo hiệu sắp đến chỗ giao nhau giữa đường bộ và đường sắt có rào chắn kín hay nửa kín ở cả hai bên đường sắt và có nhân viên ngành đường sắt điều khiển giao thông.',
  },
  'W.211a': {
    name: 'Giao nhau với đường sắt không có rào chắn',
    des: 'Biển báo hiệu sắp đến chỗ giao nhau giữa đường bộ và đường sắt hoặc đường bộ và đường sắt có từng đoạn đi chung với nhau không có rào chắn, không có người điều khiển giao thông.',
  },
  'W.211b': {
    name: 'Giao nhau với đường tàu điện',
    des: 'Biển báo hiệu sắp đến chỗ giao nhau cùng mức giữa đường bộ với đường tàu điện.',
  },
  'W.212': {
    name: 'Cầu hẹp',
    des: 'Biển báo hiệu sắp đến cầu hẹp (loại cầu có chiều rộng lòng cầu nhỏ hơn hoặc bằng 4,5 m). Khi qua cầu này, lái xe phải đi chậm, quan sát, nhường nhau và dừng lại chờ ở hai đầu cầu.',
  },
  'W.213': {
    name: 'Cầu tạm',
    des: 'Biển báo hiệu sắp đến cầu tạm (loại cầu được làm để sử dụng tạm thời cho xe qua lại). Khi gặp biển này lái xe cần thận trọng và lưu ý sau mỗi trận mưa lũ hoặc khi nước ngập nhất thiết không qua cầu.',
  },
  'W.214': {
    name: 'Cầu xoay-cầu cất',
    des: 'Biển báo hiệu sắp đến cầu xoay, cầu cất (loại cầu trong từng thời gian có cắt giao thông đường bộ để cho tàu thuyền qua lại). Các phương tiện đi trên đường bộ phải chờ đợi.',
  },
  'W.215a': {
    name: 'Kè, vực sâu phía trước',
    des: 'Biển báo hiệu sắp đến những chỗ có kè, vực sâu hoặc bờ sông áp sát đường, lái xe cần đề phòng tình huống nguy hiểm vượt kè, tụt xuống vực sâu (thường xảy ra ở những chỗ nguy hiểm).',
  },
  'W.215b': {
    name: 'Kè, vực sâu bên đường phía bên phải',
    des: 'Biển báo hiệu sắp đến những chỗ có kè, vực sâu hoặc bờ sông áp sát đường, lái xe cần đề phòng tình huống nguy hiểm vượt kè, tụt xuống vực sâu (thường xảy ra ở những chỗ nguy hiểm).',
  },
  'W.215c': {
    name: 'Kè, vực sâu bên đường phía bên trái',
    des: 'Biển báo hiệu sắp đến những chỗ có kè, vực sâu hoặc bờ sông áp sát đường, lái xe cần đề phòng tình huống nguy hiểm vượt kè, tụt xuống vực sâu (thường xảy ra ở những chỗ nguy hiểm).',
  },
  'W.216a': {
    name: 'Đường ngầm',
    des: 'Biển báo hiệu sắp đến chỗ có đường ngầm (đường tràn), đoạn đường vượt qua sông, suối, khe cạn mà nước có thể tràn qua thường xuyên hoặc khi có lũ.',
  },
  'W.216b': {
    name: 'Đường ngầm có nguy cơ lũ quét',
    des: 'Biển báo hiệu sắp đến chỗ có đường ngầm (đường tràn), đoạn đường vượt qua sông, suối, khe cạn thường xuyên có lũ quét.',
  },
  'W.217': {
    name: 'Bến phà',
    des: 'Biển báo hiệu sắp đến bến phà. Người tham gia giao thông đường bộ phải tuân theo nội quy bến phà.',
  },
  'W.218': {
    name: 'Cửa chui',
    des: 'Biển báo hiệu sắp đến chỗ đường có cổng chui, kiểu cổng tò vò chắn ngang như cổng đường hầm, cổng thành, cầu vượt đường bộ dạng cầu vòm...',
  },
  'W.219': {
    name: 'Dốc xuống nguy hiểm',
    des: 'Biển báo hiệu sắp đến chỗ dốc xuống nguy hiểm. Trị số ghi trong biển chỉ độ dốc thực tế tính bằng %.',
  },
  'W.220': {
    name: 'Dốc lên nguy hiểm',
    des: 'Biển báo hiệu sắp đến chỗ dốc lên nguy hiểm. Trị số ghi trong biển chỉ độ dốc thực tế tính bằng %.',
  },
  'W.221a': {
    name: 'Đường ổ gà, sống trâu',
    des: 'Báo truóc sắp tới đoạn đường có mặt đường không bằng phẳng, lồi lõm gập ghềnh, ổ gà, lượn sóng.',
  },
  'W.221b': {
    name: 'Đường có gồ giảm tốc',
    des: 'Biển số W.221b báo hiệu đoạn “Đường có gồ giảm tốc” để cảnh báo xe đi chậm trước khi qua những điểm có gồ giảm tốc phía trước hoặc những vị trí tiếp giáp với đầu cầu, cống bị lún, võng;',
  },
  'W.222a': {
    name: 'Đường trơn',
    des: 'Biển báo hiệu sắp đến đoạn đường có thể xảy ra trơn trượt đặc biệt là khi thời tiết xấu, mưa phùn. Lái xe cần tránh hãm phanh, tăng ga, sang số đột ngột hoặc cho xe chạy với tốc độ cao.',
  },
  'W.222b': {
    name: 'Lề đường nguy hiểm',
    des: 'Báo những nơi lề đường không ổn định, khi đi vào dễ gây văng đất đá hoặc bánh xe quay tại chỗ',
  },
  'W.223a': {
    name: 'Vách núi nguy hiểm',
    des: 'Báo hiệu đường đi sát vách núi ở bên trái đường để báo hiệu nguy hiểm cho người tham gia giao thông cẩn thận',
  },
  'W.223b': {
    name: 'Vách núi nguy hiểm',
    des: 'Báo hiệu đường đi sát vách núi ở bên trái đường để báo hiệu nguy hiểm cho người tham gia giao thông cẩn thận',
  },
  'W.224': {
    name: 'Đường người đi bộ cắt ngang',
    des: 'Biển báo hiệu sắp đến phần đường ngang dành cho người đi bộ. Gặp biển này các lái xe phải nhường đường cho người đi bộ.',
  },
  'W.225': {
    name: 'Trẻ em',
    des: 'Biển báo hiệu gần đến đoạn đường thường có trẻ em đi ngang qua hoặc tụ tập trên đường như ở vườn trẻ, trường học, câu lạc bộ đi ra. Chiều dài của đoạn đường này có thể được chỉ dẫn bằng biển phụ số 501 “Phạm vi tác dụng của biển” đặt bên dưới biển chính.',
  },
  'W.226': {
    name: 'Đường người đi xe đạp cắt ngang',
    des: 'Biển báo hiệu gần đến chỗ thường có người đi xe đạp từ những đường nhỏ cắt ngang qua hoặc từ đường dành cho xe đạp đi nhập vào đường ô tô.',
  },
  'W.227': {
    name: 'Công trường',
    des: 'Báo trước gần tới đoạn đường đang tiến hành thi công sửa chữa, cải tạo, nâng cấp có người và máy múc đang làm việc trên mặt đường. Khi gặp biển báo này tốc độ xe chạy phải giảm cho thích hợp, không gây nguy hiểm cho xe cộ và người đi đường và máy móc trên đoạn đường đó.',
  },
  'W.228a': {
    name: 'Đá lở',
    des: 'Báo trước gần tới đoạn đường có hiện tượng đất đá từ trên ta luy dương sụt lở bất ngờ gây nguy hiểm cho xe cộ và người đi đường, đặc biệt là ở những đoạn đường miền núi.',
  },
  'W.228b': {
    name: 'Đá lở',
    des: 'Báo trước gần tới đoạn đường có hiện tượng đất đá từ trên ta luy dương sụt lở bất ngờ gây nguy hiểm cho xe cộ và người đi đường, đặc biệt là ở những đoạn đường miền núi.',
  },
  'W.228c': {
    name: 'Sỏi đá bắn lên',
    des: 'Báo trước nơi có kết cấu mặt đường rời rạc, khi phương tiện đi qua, làm cho các viên đá, sỏi văng lên gây nguy hiểm và mất an toàn cho người và phương tiện tham gia giao thông',
  },
  'W.228d': {
    name: 'Nền đường yếu',
    des: 'Cảnh báo những đoạn nền đường yếu, đoạn đường đang theo dõi lún mà việc vận hành xe ở tốc độ cao có thể gây nguy hiểm',
  },
  'W.229': {
    name: 'Dải máy bay lên xuống',
    des: 'Báo trước đoạn đường ở vùng sát đường băng sân bay và cắt ngang qua hướng máy bay bay lên xuống ở độ cao thấp',
  },
  'W.230': {
    name: 'Gia súc',
    des: 'Báo trước gần tới đoạn đường thường có gia súc thả rông hoặc lùa ngang qua đường, đường ở vùng đồng cỏ của nông trường chăn nuôi, vùng thảo nguyên. Người tham gia giao thông có trách nhiệm đi chậm, quan sát và dừng lại bảo đảm cho gia súc có thể đi qua đường không bị nguy hiểm.',
  },
  'W.231': {
    name: 'Thú rừng vượt qua đường',
    des: 'Báo trước gần tới đoạn đường thường có thú rừng qua đường như đường đi qua rừng hay khu vực bảo tòn thiên nhiên cấm săn bắn, người tham gia giao thông phải đi chậm, chú ý quan sát hai bên đường và thận trọng đề phòng tai nạn.',
  },
  'W.232': {
    name: 'Gió ngang',
    des: 'Báo trước gần tới đoạn đường thường có gió ngang thổi mạnh gây nguy hiểm. Người tham gia giao thông cần phải điều chỉnh tốc độ xe chạy cho thích hợp, đề phòng gió thổi mạnh gây lật xe.',
  },
  'W.233': {
    name: 'Nguy hiểm khác',
    des: 'Cảnh báo nguy hiểm khác',
  },
  'W.234': {
    name: 'Giao nhau với đường hai chiều',
    des: 'Biển báo hiệu trên đường một chiều sắp đến chỗ giao nhau với đường hai chiều.',
  },
  'W.235': {
    name: 'Đường đôi',
    des: 'Biển báo hiệu sắp đến đoạn đường đôi (chiều đi và chiều về phân biệt rõ ràng bằng giải phân cách cứng).',
  },
  'W.236': {
    name: 'Hết đường đôi',
    des: 'Biển báo hiệu sắp kết thúc đoạn đường đôi (đoạn đường hết giải phân cách cứng).',
  },
  'W.237': {
    name: 'Đường có độ vòng lớn',
    des: 'Biển báo hiệu sắp đến chiếc cầu có độ vồng rất lớn ảnh hưởng tới tầm nhìn.',
  },
  'W.238': {
    name: 'Đường cao tốc phía trước',
    des: 'Biển báo hiệu sắp đến đường cao tốc.',
  },
  'W.239a': {
    name: 'Đường cáp điện ở phía trên',
    des: 'Báo hiệu nơi có đường dây diện cắt ngang phía trên tuyến đường.',
  },
  'W.239b': {
    name: 'Chiều cao tĩnh không thực tế',
    des: 'Chiều cao tĩnh không thực tế: là khoảng cách từ điểm cao nhất của mặt đường đến điểm thấp nhất của chướng ngại vật.',
  },
  'W.240': {
    name: 'Đường hầm phía trước',
    des: 'Biển báo hiệu sắp tới đường hầm (đường chạy hai chiều xe mà chiếu sáng lại không tốt).',
  },
  'W.241': {
    name: 'Ùn tắc giao thông',
    des: 'Báo hiệu đoạn đường hay xảy ra ùn tắc giao thông',
  },
  'W.242a': {
    name: 'Nơi đường sắt giao vuông góc với đường bộ',
    des: 'Biển W.242a báo hiệu chỗ giao nhau chỉ có một đường sắt cắt ngang đường bộ.',
  },
  'W.242b': {
    name: 'Nơi 2 đường sắt giao nhau với đường bộ',
    des: 'Để báo hiệu chỗ giao nhau có 2 tuyến đường sắt cắt ngang vuông góc với đường bộ',
  },
  'W.243a': {
    name: 'Nơi đường sắt giao không vuông góc với đường bộ',
    des: 'Đặt cách ray đường sắt gần nhất 50m',
  },
  'W.243b': {
    name: 'Nơi đường sắt giao không vuông góc với đường bộ',
    des: 'Đặt cách ray đường sắt gần nhất 100m',
  },
  'W.243c': {
    name: 'Nơi đường sắt giao không vuông góc với đường bộ',
    des: 'Đặt cách ray đường sắt gần nhất 150m',
  },
  'W.244': {
    name: 'Đoạn đường hay xảy ra tai nạn',
    des: 'Biển báo hiệu đoạn đường phía trước thường xảy ra tai nạn để lái xe cần đặc biệt chú ý.',
  },
  'W.245a': {
    name: 'Đi chậm',
    des: 'Dùng để nhắc lái xe giảm tốc độ',
  },
  'W.245b': {
    name: 'Đi chậm',
    des: 'Dùng để nhắc lái xe giảm tốc độ',
  },
  'W.246a': {
    name: 'Chú ý chướng ngại vật: Vòng tránh sang hai bên',
    des: 'Biển báo hiệu phía trước có chướng ngại vật. người lái xe cần giảm tốc độ đi vòng tránh sang hai bên.',
  },
  'W.246b': {
    name: 'Chú ý chướng ngại vật: Vòng tránh sang bên trái',
    des: 'Biển báo hiệu phía trước có chướng ngại vật. người lái xe cần giảm tốc độ đi vòng tránh sang bên trái.',
  },
  'W.246c': {
    name: 'Chú ý chướng ngại vật: Vòng tránh sang bên phải',
    des: 'Biển báo hiệu phía trước có chướng ngại vật. người lái xe cần giảm tốc độ đi vòng tránh sang bên phải.',
  },
  'W.247': {
    name: 'Chú ý xe đỗ',
    des: 'Để cảnh báo có các loại xe ô tô, máy kéo, rơ moóc hoặc sơ-mi rơ-moóc được kéo bởi xe ô tô hoặc ô tô đầu kéo, xe máy chuyên dùng đang đỗ chiếm một phần đường xe chạy',
  },
  'R.122': {
    name: 'Dừng lại',
    des: 'Biển báo hiệu buộc các xe cơ giới và thô sơ kể cả xe được ưu tiên theo quy định phải dừng lại. Chỉ được phép đi nếu có người điều khiển giao thông hoặc đèn cờ cho phép đi. Nếu không thì chỉ được phép đi khi trên đường không còn nguy cơ gây mất an toàn giao thông.',
  },
  'R.301a': {
    name: 'Các xe chỉ được đi thẳng',
    des: 'Được đặt trước ngã ba, ngã tư. Các xe chỉ được đi thẳng ở khu vực ngã ba, ngã tư.',
  },
  'R.301b': {
    name: 'Các xe chỉ được rẽ phải',
    des: 'Được đặt sau ngã ba, ngã tư. Các xe chỉ được rẽ phải ở khu vực trước mặt biển.',
  },
  'R.301c': {
    name: 'Các xe chỉ được rẽ trái',
    des: 'Được đặt sau ngã ba, ngã tư. Các xe chỉ được rẽ trái ở khu vực trước mặt biển.',
  },
  'R.301d': {
    name: 'Các xe chỉ được rẽ phải',
    des: 'Được đặt trước ngã ba, ngã tư. Các xe chỉ được rẽ phải ở phạm vi ngã ba, ngã tư đằng sau mặt biển.',
  },
  'R.301e': {
    name: 'Các xe chỉ được rẽ trái',
    des: 'Được đặt trước ngã ba, ngã tư. Các xe chỉ được rẽ trái ở phạm vi ngã ba, ngã tư đằng sau mặt biển.',
  },
  'R.301f': {
    name: 'Các xe chỉ được đi thẳng và rẽ phải',
    des: 'Được đặt trước ngã ba, ngã tư. Các xe chỉ được phép đi thẳng hay rẽ phải ở khu vực sau mặt biển.',
  },
  'R.301g': {
    name: 'Các xe chỉ được đi thẳng và rẽ trái',
    des: 'Được đặt trước ngã ba, ngã tư. Các xe chỉ được phép đi thẳng hay rẽ trái ở khu vực sau mặt biển và được phép quay đầu xe để đi theo hướng ngược lại.',
  },
  'R.301h': {
    name: 'Các xe chỉ được rẽ trái và phải',
    des: 'Được đặt sau ngã ba, ngã tư. Các xe chỉ được phép rẽ trái, quay đầu hoặc rẽ phải ở khu vực ngã ba, ngã tư trước mặt biển.',
  },
  'R.302a': {
    name: 'Hướng phải đi vòng chướng ngại vật',
    des: 'Để báo các loại xe hướng đi để qua một chướng ngại vật (Chỉ được vòng sang phải)',
  },
  'R.302b': {
    name: 'Hướng phải đi vòng chướng ngại vật',
    des: 'Để báo các loại xe hướng đi để qua một chướng ngại vật (Chỉ được vòng sang trái)',
  },
  'R.302c': {
    name: 'Hướng phải đi vòng chướng ngại vật',
    des: 'Để báo các loại xe hướng đi để qua một chướng ngại vật ',
  },
  'R.303': {
    name: 'Nơi giao nhau chạy theo vòng xuyến',
    des: 'Biển có hiệu lực bắt buộc các xe muốn chuyển hướng phải chạy vòng theo đảo an toàn theo hướng mũi tên tại nơi đường giao nhau (ngã ba, ngã tư).',
  },
  'R.304': {
    name: 'Đường dành cho xe thô sơ',
    des: 'Biển báo đường dành cho xe thô sơ (kể cả xe của người khuyết tật) và người đi bộ, bắt buộc phải đi theo đường dành riêng này, cấm phương tiện giao thông cơ giới kể cả các xe được ưu tiên theo Luật Giao thông đường bộ đi vào đường đã đặt biển này, trừ trường hợp đi cắt ngang qua nhưng phải bảo đảm tuyệt đối an toàn cho người đi bộ.',
  },
  'R.305': {
    name: 'Đường dành cho người đi bộ',
    des: 'Biển báo đường dành riêng cho người đi bộ.Các phương tiện giao thông đường bộ kể cả xe được ưu tiên theo Luật Giao thông đường bộ không được phép đi vào, trừ trường hợp đi cắt ngang qua, nhưng phải bảo đảm tuyệt đối an toàn cho người đi bộ.',
  },
  'R.306': {
    name: 'Tốc độ tối thiểu cho phép',
    des: 'Biển báo tốc độ tối thiểu cho phép. Biển có hiệu lực bắt buộc các loại xe cơ giới chạy với tốc độ không nhỏ hơn trị số ghi trên biển trong điều kiện giao thông thuận lợi và an toàn. Các loại xe có tốc độ tối đa theo quy định của nhà sản xuất không đạt tốc độ tối thiểu đã ghi trên biển không được phép đi vào đường này.',
  },
  'R.307': {
    name: 'Hết hạn chế tốc độ tối thiểu',
    des: 'Biển báo hết đoạn đường hạn chế tốc độ tối thiểu. Kể từ biển này các xe được phép chạy chậm hơn trị số ghi trên biển nhưng không được gây cản trở các xe khác.',
  },
  'R.308a': {
    name: 'Tuyến đường cầu vượt cắt qua',
    des: 'Biển số R.308a báo cho người lái xe chỉ được đi thẳng hoặc rẽ trái trên cầu vượt.',
  },
  'R.308b': {
    name: 'Tuyến đường cầu vượt cắt qua',
    des: 'Biển số R.308b báo cho người lái xe chỉ được đi thẳng hoặc rẽ phải trên cầu vượt.',
  },
  'R.309': {
    name: 'Ấn còi',
    des: 'Biển báo lệnh cho người lái xe phải bấm còi.',
  },
  'R.310a': {
    name: 'Hướng đi phải theo cho xe chở hàng nguy hiểm',
    des: 'Để báo cho các lại xe chở hàng nguy hiểm phải đi theo hướng quy định. Xe bắt buộc rẽ trái.',
  },
  'R.310b': {
    name: 'Hướng đi phải theo cho xe chở hàng nguy hiểm',
    des: 'Để báo cho các lại xe chở hàng nguy hiểm phải đi theo hướng quy định. Xe bắt buộc đi thẳng.',
  },
  'R.310c': {
    name: 'Hướng đi phải theo cho xe chở hàng nguy hiểm',
    des: 'Để báo cho các lại xe chở hàng nguy hiểm phải đi theo hướng quy định. Xe bắt buộc rẽ phải.',
  },
  'R.403a': {
    name: 'Đường dành cho ôtô',
    des: 'Biển báo hiệu bắt đầu đường dành cho các loại ôtô đi lại.',
  },
  'R.403b': {
    name: 'Đường dành cho ôtô, xe máy',
    des: 'Biển báo hiệu bắt đầu đường dành cho các loại ôtô, xe máy (kể cả xe gắn máy).',
  },
  'R.403c': {
    name: 'Đường dành cho xe buýt',
    des: 'Để báo hiệu bắt đầu đường dành cho xe buýt',
  },
  'R.403d': {
    name: 'Đường dành cho xe ô tô con',
    des: 'Để báo hiệu bắt đầu đường dành cho xe ô tô con',
  },
  'R.403e': {
    name: 'Đường dành cho xe máy',
    des: 'Để báo hiệu bắt đầu đường dành cho xe máy',
  },
  'R.403f': {
    name: 'Đường dành cho xe máy và xe đạp',
    des: 'Để báo hiệu bắt đầu đường dành cho xe máy (Kể cả xe gắn máy) và xe đạp (Kể cả xe thô sơ)',
  },
  'R.403g': {
    name: 'Đường dành cho xe chở hàng bốn bánh gắn động cơ',
    des: 'Để báo hiệu bắt đầu đường dành cho chở hàng bốn bánh gắn động cơ',
  },
  'R.403h': {
    name: 'Đường dành cho xe chở người bốn bánh gắn động cơ',
    des: 'Để báo hiệu bắt đầu đường dành cho chở người bốn bánh gắn động cơ',
  },
  'R.403k': {
    name: 'Đường dành cho xe chở hàng, xe chở người bốn bánh gắn động cơ',
    des: 'Để báo hiệu bắt đầu đường dành cho chở hàng, xe chở người bốn bánh gắn động cơ',
  },
  'R.404a': {
    name: 'Hết đoạn đường dành cho ôtô',
    des: 'Đến hết đoạn đường dành cho ôtô đi lại',
  },
  'R.404b': {
    name: 'Hết đoạn đường dành cho ôtô và xe máy',
    des: 'Đến hết đoạn đường dành cho ôtô, xe máy đi lại',
  },
  'R.404c': {
    name: 'Hết đường dành cho xe buýt',
    des: 'Báo hiệu hết đoạn đường dành cho xe buýt',
  },
  'R.404d': {
    name: 'Hết đường dành cho xe ô tô con',
    des: 'Báo hiệu hết đoạn đường dành cho xe ô tô con',
  },
  'R.404e': {
    name: 'Hết đường dành cho xe máy',
    des: 'Báo hiệu hết đoạn đường dành cho xe máy',
  },
  'R.404f': {
    name: 'Hết đường dành cho xe máy và xe đạp',
    des: 'Báo hiệu hết đoạn đường dành cho xe máy và xe đạp',
  },
  'R.404g': {
    name: 'Hết đoạn đường dành cho xe chở hàng bốn bánh gắn động cơ',
    des: 'Báo hiệu hết đoạn đường dành cho xe chở hàng bốn bánh gắn động cơ',
  },
  'R.404h': {
    name: 'Hết đoạn đường dành cho xe chở người bốn bánh gắn động cơ',
    des: 'Báo hiệu hết đoạn đường dành cho xe chở người bốn bánh gắn động cơ',
  },
  'R.404k': {
    name: 'Hết đoạn đường dành cho xe chở hàng, xe chở người bốn bánh gắn động cơ',
    des: 'Báo hiệu hết đoạn đường dành cho xe chở hàng, xe chở người bốn bánh gắn động cơ',
  },
  'R.411': {
    name: 'Hướng đi trên mỗi làn đường phải theo',
    des: 'Biển báo hiệu cho người tham gia giao thông biết số lượng làn đường trên mặt đường và hướng đi trên mỗi làn đường theo vạch kẻ đường.',
  },
  'R.412a': {
    name: 'Làn đường dành cho xe khách',
    des: 'Biển báo hiệu làn đường dành riêng cho ôtô khách (kể cả ôtô buýt).',
  },
  'R.412b': {
    name: 'Làn đường dành cho xe con',
    des: 'Làn đường dành cho xe con',
  },
  'R.412c': {
    name: 'Làn đường dành cho xe tải',
    des: 'Làn đường dành cho xe tải',
  },
  'R.412d': {
    name: 'Làn đường dành cho xe mô tô',
    des: 'Làn đường dành cho xe mô tô',
  },
  'R.412e': {
    name: 'Làn đường dành cho xe buýt',
    des: 'Làn đường danh cho xe buýt',
  },
  'R.412f': {
    name: 'Làn đường dành cho xe ô tô',
    des: 'Làn đường dành cho xe ô tô',
  },
  'R.412g': {
    name: 'Làn đường danh cho xe mô tô và đạp',
    des: 'Làn đường dành riêng cho xe máy (kể cả xe gắn máy) và xe đạp (Kể cả các loại xe thô sơ khác)',
  },
  'R.412h': {
    name: 'Làn đường dành cho xe đạp',
    des: 'Làn đường dành riêng cho xe đạp (kể cả các loại xe thô sơ khác)',
  },
  'R.412i': {
    name: 'Kết thúc làn đường dành cho xe khách',
    des: 'Kết thúc làn đường dành cho xe khách',
  },
  'R.412j': {
    name: 'Kết thúc làn đường dành cho xe con',
    des: 'Kết thúc làn đường dành cho xe con',
  },
  'R.412k': {
    name: 'Kết thúc làn đường dành cho xe tải',
    des: 'Kết thúc làn đường dành cho xe tải',
  },
  'R.412l': {
    name: 'Kết thúc làn đường dành cho xe mô tô',
    des: 'Kết thúc làn đường dành cho xe mô tô',
  },
  'R.412m': {
    name: 'Kết thúc làn đường dành cho xe bus',
    des: 'Kết thúc làn đường dành cho xe bus',
  },
  'R.412n': {
    name: 'Kết thúc làn đường dành cho xe ô tô',
    des: 'Kết thúc làn đường dành cho xe ô tô',
  },
  'R.412o': {
    name: 'Kết thúc làn đường dành cho xe máy và xe đạp',
    des: 'Báo hiệu kết thúc làn đường dành cho xe máy và xe đạp',
  },
  'R.412p': {
    name: 'Kết thúc làn đường dành cho xe đạp',
    des: 'Báo hiệu kết thúc làn đường dành cho xe đạp',
  },
  'R.415a': {
    name: 'Biển gộp làn đường theo phương tiện',
    des: 'Để báo hiệu cho người tham gia giao thông biết số lượng làn đường và loại xe được phép lưu thông trên từng làn đường theo quy định. Biển không áp dụng với các xe chuyển làn để ra vào',
  },
  'R.415b': {
    name: 'Kết thúc làn đường theo phương tiện',
    des: 'Để chỉ dẫn hết đoạn đường lưu thông trên từng làn đường theo quy định',
  },
  'R.420': {
    name: 'Bắt đầu khu dân cư',
    des: 'Biển báo hiệu bắt đầu đoạn đường vào phạm vi khu đông dân cư. Biển có tác dụng báo cho người tham gia giao thông biết phạm vi phải tuân theo những quy định đi đường được áp dụng ở khu đông dân cư.',
  },
  'R.421': {
    name: 'Hết khu đông dân cư',
    des: 'Biển báo hiệu hết đoạn đường qua phạm vi khu đông dân cư. Biển có tác dụng báo cho người tham gia giao thông biết phạm vi phải tuân theo những quy định đi đường được áp dụng ở khu đông dân cư đã hết hiệu lực.',
  },
  'R.E,9a': {
    name: 'Cấm đỗ xe trong khu vực',
    des: 'Biển báo Cấm đỗ xe trong khu vực có hiệu lực cho tất cả các tuyến đường trong một khu vực (hiệu lực cho cả khu vực).',
  },
  'R.E,9b': {
    name: 'Cấm đỗ xe theo giờ trong khu vực',
    des: 'Biển báo Cấm đỗ xe theo giờ trong khu vực có hiệu lực cho tất cả các tuyến đường trong một khu vực (hiệu lực cho cả khu vực).',
  },
  'R.E,9c': {
    name: 'Khu vực đỗ xe',
    des: 'Biển báo khu vực đỗ xe trong khu vực có hiệu lực cho tất cả các tuyến đường trong một khu vực (hiệu lực cho cả khu vực).',
  },
  'R.E,9d': {
    name: 'Hạn chế tốc độ tối đa trong khu vực',
    des: 'Để quy định hạn chế tốc độ tối đa trong khu vực có hiệu lực cho tất cả các tuyến đường trong một khu vực (hiệu lực cho cả khu vực).',
  },
  'R.E,10a': {
    name: 'Hết cấm đỗ xe trong khu vực',
    des: 'Để báo hiệu hết cấm đỗ xe trong khu vực có hiệu lực cho tất cả các tuyến đường trong một khu vực (hiệu lực cho cả khu vực).',
  },
  'R.E,10b': {
    name: 'Hết cấm đỗ xe theo giờ trong khu vực',
    des: 'Để báo hiệu hết cấm đỗ xe theo giờ trong khu vực có hiệu lực cho tất cả các tuyến đường trong một khu vực (hiệu lực cho cả khu vực).',
  },
  'R.E,10c': {
    name: 'Hết khu vực đỗ xe',
    des: 'Để quy định hết khu vực đỗ xe trong khu vực có hiệu lực cho tất cả các tuyến đường trong một khu vực (hiệu lực cho cả khu vực).',
  },
  'R.E,10d': {
    name: 'Hết hạn chế tốc độ tối đa trong khu vực',
    des: 'Để quy định hết hạn chế tốc độ tối đa trong khu vực có hiệu lực cho tất cả các tuyến đường trong một khu vực (hiệu lực cho cả khu vực).',
  },
  'R.E,11a': {
    name: 'Báo hiệu có hầm chui',
    des: 'Chỉ dẫn đoạn đường qua hầm có áp dụng quy định giao thông riêng.',
  },
  'R.E,11b': {
    name: 'Kết thúc hầm chui',
    des: 'Chỉ dẫn hết đoạn đường qua hầm, các quy định giao thông riêng không còn áp dụng.',
  },
  'I.401': {
    name: 'Bắt đầu đường ưu tiên',
    des: 'Biển chỉ dẫn các phương tiện trên trục đường chính được ưu tiên đi trước ở nơi đường giao nhau, các phương tiện từ đường nhánh ra phải dừng lại nhường đường cho phương tiện trên đường chính đi trước, trừ các xe được ưu tiên theo Luật Giao thông đường bộ.',
  },
  'I.402': {
    name: 'Hết đường ưu tiên',
    des: 'Biển chỉ dẫn đã hết đoạn đường ưu tiên. Trên đoạn đường tiếp theo, các xe đi đúng với tốc độ quy định, qua nơi giao nhau ưu tiên bên phải.',
  },
  'I.405a': {
    name: 'Đường cụt',
    des: 'Chỉ lối rẽ vào đường cụt',
  },
  'I.405b': {
    name: 'Đường cụt',
    des: 'Chỉ lối rẽ vào đường cụt',
  },
  'I.405c': {
    name: 'Đường cụt',
    des: 'Chỉ dẫn phía trước là đường cụt',
  },
  'I.406': {
    name: 'Được ưu tiên qua đường hẹp',
    des: 'Biển chỉ dẫn có quyền được ưu tiên đi trước trên đoạn đường hẹp khi gặp xe đi ngược chiều, trừ trường hợp trên hướng đi ngược chiều có phương tiện đã đi vào phạm vi đường hẹp thì xe đi theo chiều ưu tiên cũng phải nhường đường.',
  },
  'I.407a': {
    name: 'Đường một chiều',
    des: 'Chỉ cho phép các loại phương tiệngiao thông đi vào theo chiều mũi tên chỉ, cấm quay đầu ngược lại (trừ các xe được quyền ưu tiên theo Luật Giao thông đường bộ).',
  },
  'I.407b': {
    name: 'Đường một chiều',
    des: 'Chỉ cho phép các loại phương tiệngiao thông đi vào theo chiều mũi tên chỉ, cấm quay đầu ngược lại (trừ các xe được quyền ưu tiên theo Luật Giao thông đường bộ).',
  },
  'I.407c': {
    name: 'Đường một chiều',
    des: 'Chỉ cho phép các loại phương tiệngiao thông đi vào theo chiều mũi tên chỉ, cấm quay đầu ngược lại (trừ các xe được quyền ưu tiên theo Luật Giao thông đường bộ).',
  },
  'I.408': {
    name: 'Nơi đỗ xe',
    des: 'Biển chỉ dẫn những nơi được phép đỗ xe, những bãi đỗ xe, bến xe v.v...',
  },
  'I.408a': {
    name: 'Nơi đỗ xe một phần trên hè phố',
    des: 'Biển chỉ dẫn những nơi được phép đỗ xe một phần trên hè phố rộng, phải đặt biển số. Xe phải đổ từ 1⁄2 thân xe trở lên trên hè phố.',
  },
  'I.409': {
    name: 'Chỗ quay xe',
    des: 'Biển chỉ dẫn vị trí được phép quay đầu xe kiểu chữ U. Biển không cấm rẽ trái',
  },
  'I.410': {
    name: 'Khu vực quay xe',
    des: 'Biển chỉ dẫn khu vực được phép quay đầu xe kiểu chữ U. Biển không cấm rẽ trái.',
  },
  'I.413a': {
    name: 'Đường phía trước có làn đường dành cho ô tô khách',
    des: 'Biển chỉ dẫn đường có làn đường dành riêng cho xe ô tô khách theo chiều ngược lại. Biển được đặt ở ngã ba, ngã tư đầu đường một chiều mà hướng ngược chiều có xe ô tô khách được phép chạy.',
  },
  'I.413b': {
    name: 'Rẽ ra đường có làn dành cho xe khách',
    des: 'Biển chỉ dẫn ở ngã ba, ngã tư rẽ phải hoặc rẽ trái là rẽ ra đường có làn đường dành cho xe ô tô khách.',
  },
  'I.413c': {
    name: 'Rẽ ra đường có làn dành cho xe khách',
    des: 'Biển chỉ dẫn ở ngã ba, ngã tư rẽ phải hoặc rẽ trái là rẽ ra đường có làn đường dành cho xe ô tô khách.',
  },
  'I.414a': {
    name: 'Chỉ hướng đường',
    des: 'Chỉ hướng đường đến các địa danh, khu dân cư',
  },
  'I.414b': {
    name: 'Chỉ hướng đường',
    des: 'Chỉ hướng đường đến các địa danh, khu dân cư',
  },
  'I.414c': {
    name: 'Chỉ hướng đường',
    des: 'Chỉ hướng đường đến các địa danh, khu dân cư',
  },
  'I.414d': {
    name: 'Chỉ hướng đường',
    des: 'Chỉ hướng đường đến các địa danh, khu dân cư',
  },
  'I.415': {
    name: 'Mũi tên chỉ hướng đi',
    des: 'Chỉ dẫn hướng đi đến một địa danh lân cận tiếp theo và khoảng cách (làm trong đến km) đến nơi đó.',
  },
  'I.416': {
    name: 'Đường tránh',
    des: 'Chỉ dẫn lối đi đường tránh, đường vòng trong các trường hợp đường chính bị tắc hoặc đường chọn cấm một số loại xe đi qua',
  },
  'I.417a': {
    name: 'Chỉ hướng đường phải đi cho từng loại xe',
    des: 'Chỉ hướng đường phải đi cho từng lại xe ghi trên biển đến một khi dân cư tiếp theo',
  },
  'I.417b': {
    name: 'Chỉ hướng đường phải đi cho từng loại xe',
    des: 'Chỉ hướng đường phải đi cho từng lại xe ghi trên biển đến một khi dân cư tiếp theo',
  },
  'I.417c': {
    name: 'Chỉ hướng đường phải đi cho từng loại xe',
    des: 'Chỉ hướng đường phải đi cho từng lại xe ghi trên biển đến một khi dân cư tiếp theo',
  },
  'I.418': {
    name: 'Lối đi ở những chỗ cấm rẽ',
    des: 'Chỉ lối đi ở các nơi đường giao nhau bị cấm rẽ',
  },
  'I.419a': {
    name: 'Chỉ dẫn địa giới',
    des: 'Chỉ dẫn địa giới hành chính giữa các thành phố, tỉnh, huyện. Đặt trên các tuyến đường quốc lộ, đường tỉnh',
  },
  'I.419b': {
    name: 'Chỉ dẫn địa giới',
    des: 'Chỉ dẫn địa giới hành chính giữa các thành phố, tỉnh, huyện. Áp dụng cho các tuyến đường đối ngoại và các tuyến đường có nhiều người nước ngoài',
  },
  'I.422a': {
    name: 'Di tích lịch sử',
    des: 'Chỉ dẫn những nơi có di tích lịch sử hoặc những nơi có danh lam thắng cảnh, nhưng nơi có thể tham quan v.v… ở hai ven đường',
  },
  'I.422b': {
    name: 'Di tích lịch sử',
    des: 'Chỉ dẫn những nơi có di tích lịch sử hoặc những nơi có danh lam thắng cảnh, những nơi có thể tham quan ở hai ven đường v.v…',
  },
  'I.423a': {
    name: 'Vị trí người đi bộ sang ngang',
    des: 'Chỉ dẫn người đi bộ và người tham gia giao thông biết vị trí dành cho người đi bộ sang ngang',
  },
  'I.423b': {
    name: 'Vị trí người đi bộ sang ngang',
    des: 'Chỉ dẫn người đi bộ và người tham gia giao thông biết vị trí dành cho người đi bộ sang ngang',
  },
  'I.423c': {
    name: 'Điểm bắt đầu đường đi bộ',
    des: 'Chỉ dẫn người đi bộ và người tham gia giao thông biết nơi dành cho người đi bộ',
  },
  'I.424a': {
    name: 'Cầu vượt qua đường cho người đi bộ',
    des: 'Chỉ dẫn cho người đi bộ sử dụng cầu vượt qua đường',
  },
  'I.424b': {
    name: 'Cầu vượt qua đường cho người đi bộ',
    des: 'Chỉ dẫn cho người đi bộ sử dụng cầu vượt qua đường',
  },
  'I.424c': {
    name: 'Hầm chui qua đường cho người đi bộ',
    des: 'Chỉ dẫn cho người sử dụng hầm chui qua đường',
  },
  'I.424d': {
    name: 'Hầm chui qua đường cho người đi bộ',
    des: 'Chỉ dẫn cho người sử dụng hầm chui qua đường',
  },
  'I.425': {
    name: 'Bệnh viện',
    des: 'Chỉ dẫn sắp đến cơ sở điều trị bệnh ở gần đường như bệnh viện, bệnh xá, trạm xá….',
  },
  'I.426': {
    name: 'Trạm cấp cứu',
    des: 'Chỉ dẫn nơi có trạm cấp cứu y tế ở gần đường',
  },
  'I.427a': {
    name: 'Trạm sửa chữa',
    des: 'Chỉ dẫn nơi đặt xưởng, trạm chuyên phục vụ sửa chữa ô tô xe máy hỏng trên đường',
  },
  'I.427b': {
    name: 'Trạm kiểm tra trọng tải xe',
    des: 'Chỉ dẫn nơi đặt trạm kiểm tra tải trọng xe',
  },
  'I.428': {
    name: 'Cửa hàng xăng dầu',
    des: 'Chỉ dẫn những nơi có đặt cửa hàng xăng, dầu hoặc nạp điện phục vụ cho phương tiện giao thông đi trên đường',
  },
  'I.429': {
    name: 'Nơi rửa xe',
    des: 'Chỉ dẫn những nơi có bố trí rửa xe',
  },
  'I.430': {
    name: 'Điện thoại',
    des: 'Chỉ dẫn những nơi có đặt trạm điện thoại công cộng chuyên phục vụ khách đi đường',
  },
  'I.431': {
    name: 'Trạm dừng nghỉ',
    des: 'Chỉ dẫn những nơi có các dịch vụ phục vụ khách đi đường (ăn uống, nghỉ ngơi, cung cấp nhiên liệu….)',
  },
  'I.432': {
    name: 'Khách sạn',
    des: 'Chỉ đãn nơi có khách sạn phục vụ khách đi đường',
  },
  'I.433a': {
    name: 'Nơi nghỉ mát',
    des: 'Chỉ dẫn nơi nghỉ mát',
  },
  'I.433b': {
    name: 'Nơi cắm trại',
    des: 'Chỉ dẫn sắp đến nơi có vị trí cắm trại',
  },
  'I.433c': {
    name: 'Nơi dành cho nhà lưu động',
    des: 'Chỉ dẫn sắp đến nơi tập kết nhà lưu động',
  },
  'I.433d': {
    name: 'Nơi cắm trại và nhà lưu động',
    des: 'Chỉ dẫn sắp đến nơi có vị trí cắm trại, nơi tập kết nhà lưu động',
  },
  'I.433e': {
    name: 'Báo hiệu nhà trọ',
    des: 'Chỉ dẫn sắp đến nơi có nhà trọ',
  },
  'I.434a': {
    name: 'Bến xe buýt',
    des: 'Chỉ dẫn chỗ dừng đỗ xe buýt cho khách lên xuống',
  },
  'I.434b': {
    name: 'Bến xe tải',
    des: 'Chỉ dẫn bến xe khách',
  },
  'I.435': {
    name: 'Bến xe điện',
    des: 'Chỉ dẫn chỗ dừng đỗ xe điện cho khách lên xuống',
  },
  'I.436': {
    name: 'Trạm cảnh sát giao thông',
    des: 'Chỉ dẫn nơi đặt trạm cảnh sát giao thông. Các phương tiện phải giảm tốc độ đến mức an toàn và không được vượt khi đi qua khu vực này.',
  },
  'I.437': {
    name: 'Đường cao tốc',
    des: 'Để chỉ dẫn bắt đầu đường cao tốc, đặt biển số I.437 “Đường cao tốc”.',
  },
  'I.439': {
    name: 'Tên cầu',
    des: 'Chỉ dẫn các thông tin về một cầu',
  },
  'I.440': {
    name: 'Đường đang thi công',
    des: 'Chỉ dẫn những đoạn đường đang thi công sửa chữa hoặc nâng cấp cải tạo.',
  },
  'I.441a': {
    name: 'Báo hiệu phía trước có công trường thi công',
    des: 'Báo cho người tham gia giao thông biết phía trước cách 500m có công trường thi công, sửa chữa hoặc nâng cấp',
  },
  'I.441b': {
    name: 'Báo hiệu phía trước có công trường thi công',
    des: 'Báo cho người tham gia giao thông biết phía trước cách 100m có công trường thi công, sửa chữa hoặc nâng cấp',
  },
  'I.441c': {
    name: 'Báo hiệu phía trước có công trường thi công',
    des: 'Báo cho người tham gia giao thông biết phía trước cách 100m có công trường thi công, sửa chữa hoặc nâng cấp',
  },
  'I.442': {
    name: 'Chợ',
    des: 'Báo sắp đến khu vực có chợ gần đường. Xe cơ giới qua lại khu vực này phải chú ý quan sát, giảm tốc độ.',
  },
  'I.443': {
    name: 'Xe kéo moóc',
    des: 'Báo hiệu xe có kéo theo moóc hoặc xe',
  },
  'I.444a': {
    name: 'Biển báo chỉ dẫn địa điểm',
    des: 'Chỉ dẫn cho người đi đường biết hướng vào ga xe lửa',
  },
  'I.444b': {
    name: 'Biển báo chỉ dẫn địa điểm',
    des: 'Chỉ dẫn cho người đi đường biết hướng vào sân bay',
  },
  'I.444c': {
    name: 'Biển báo chỉ dẫn địa điểm',
    des: 'Chỉ dẫn cho người đi đường biết hướng vào bãi đậu xe',
  },
  'I.444d': {
    name: 'Biển báo chỉ dẫn địa điểm',
    des: 'Chỉ dẫn cho người đi đường biết hướng vào bến xe khách đường dài',
  },
  'I.444e': {
    name: 'Biển báo chỉ dẫn địa điểm',
    des: 'Chỉ dẫn cho người đi đường biết hướng vào bệnh viện và trạm cấp cứu',
  },
  'I.444f': {
    name: 'Biển báo chỉ dẫn địa điểm',
    des: 'Chỉ dẫn cho người đi đường biết hướng vào bến tàu khách',
  },
  'I.444g': {
    name: 'Biển báo chỉ dẫn địa điểm',
    des: 'Chỉ dẫn cho người đi đường biết hướng vào khu danh thắng và du lịch',
  },
  'I.444h': {
    name: 'Biển báo chỉ dẫn địa điểm',
    des: 'Chỉ dẫn cho người đi đường biết hướng vào trạm bán xăng dầu',
  },
  'I.444i': {
    name: 'Biển báo chỉ dẫn địa điểm',
    des: 'Chỉ dẫn cho người đi đường biết hướng vào trạm phục vụ rửa xe',
  },
  'I.444j': {
    name: 'Biển báo chỉ dẫn địa điểm',
    des: 'Chỉ dẫn cho người đi đường biết hướng ra bến phà',
  },
  'I.444k': {
    name: 'Biển báo chỉ dẫn địa điểm',
    des: 'Chỉ dẫn cho người đi đường biết hướng vào ga tàu điện ngầm',
  },
  'I.444l': {
    name: 'Biển báo chỉ dẫn địa điểm',
    des: 'Chỉ dẫn cho người đi đường biết hướng vào trạm dừng nghỉ',
  },
  'I.444m': {
    name: 'Biển báo chỉ dẫn địa điểm',
    des: 'Chỉ dẫn cho người đi đường biết hướng vào sửa chữa xe trong khu dịch vụ',
  },
  'I.445a': {
    name: 'Đường trơn phải chạy chậm',
    des: 'Chỉ dẫn đoạn đường trơn trượt, phải đi chậm',
  },
  'I.445b': {
    name: 'Đường dốc phải đi chậm',
    des: 'Chỉ dẫn đoạn đường dốc phải đi chậm, lái xe cẩn thận',
  },
  'I.445c': {
    name: 'Đoạn đường sương mù',
    des: 'Chỉ dẫn đoạn đoạn đường sương mù tầm nhìn hạn chế phải đi chậm, tập trung quan sát.',
  },
  'I.445d': {
    name: 'Nền đường yếu',
    des: 'Chỉ dẫn đoạn đường có nên yếu nhắc nhở lái xe đi chậm và cẩn thận',
  },
  'I.445e': {
    name: 'Xe lớn hoặc quá khổ đi sát về bên phải',
    des: 'Chỉ dẫn xe lớn hoặc quá khổ đi sát về bên phải, hướng dẫn cho lái xe lớn hoặc quá khổ phải đi tốc độ thấp không được chiếm làn đường của các loại xe,',
  },
  'I.445f': {
    name: 'Chú ý gió ngang',
    des: 'Chỉ dẫn người đi đường chú ý khu vực có gió ngang mạnh.',
  },
  'I.445g': {
    name: 'Đoạn đường hay xảy ra tai nạn',
    des: 'Chỉ dẫn đoạn đường hay sảy ra tai nạn.',
  },
  'I.445h': {
    name: 'Xuống dốc liên tục',
    des: 'Chỉ dẫn sắp vào đoạn đường xuống dốc liên tục, nhằm nhắc nhở lái xe phải đi chậm, đi sát bên phải.',
  },
  'I.446': {
    name: 'Nơi đỗ xe dành cho người tàn tật',
    des: 'Biển chỉ dẫn vị trí thiết bị chuyên dùng cho người tàn tật.',
  },
  'I.447a': {
    name: 'Cầu vượt liên thông',
    des: 'Biển được đặt trước khi vào cầu vượt . Biển chỉ dẫn tại cầu vượt liên thông xe có thể đi thẳng hoặc theo chỉ dẫn trên hình vẽ để rẽ trái hay rẽ phải.',
  },
  'I.447b': {
    name: 'Cầu vượt liên thông',
    des: 'Biển được đặt trước khi vào cầu vượt . Biển chỉ dẫn tại cầu vượt liên thông xe có thể đi thẳng hoặc theo chỉ dẫn trên hình vẽ để rẽ trái hay rẽ phải.',
  },
  'I.447c': {
    name: 'Cầu vượt liên thông',
    des: 'Chỉ dẫn sắp vào cầu vượt có tổ chức giao thông liên thông giữa các tuyến',
  },
  'I.447d': {
    name: 'Cầu vượt liên thông',
    des: 'Chỉ đẫn sắp vào cầu vượt có tổ chức giao thông liên thông giữa các tuyển',
  },
  'I.448': {
    name: 'Làn đường cứu nạn hay làn thoát xe khẩn cấp',
    des: 'Biển chỉ dẫn gồm 3 cặp biển ở các cự ly 2 km, 1 km và 300 m nhằm chỉ dẫn cho người tham gia giao thông biết vị trí và khoảng cách có làn cứu nạn.',
  },
  'I.449': {
    name: 'Biển tên đường',
    des: 'Biển báo tên đường cho các tuyến đường đối ngoại.',
  },
  'S.501': {
    name: 'Phạm vi tác dụng của biển',
    des: 'Biển được đặt dưới các loại biển báo nguy hiểm, biển báo cấm hoặc hạn chế. Biển thông báo chiều dài đoạn đường nguy hiểm hay đoạn đường phải thi hành lệnh cấm hoặc hạn chế.',
  },
  'S.502': {
    name: 'Khoảng cách đến đối tượng báo hiệu',
    des: 'Biển được đặt dưới các loại biển báo nguy hiểm, biển báo cấm hoặc hạn chế, biển hiệu lệnh và biển chỉ dẫn . Biển thông báo khoảng cách thực tế từ vị trí đặt biển đến đối tượng báo hiệu ở phía trước.',
  },
  'S.503a': {
    name: 'Hướng tác dụng của biển',
    des: 'Để chỉ hướng tác dụng của biển là hướng vuông góc với chiều đi',
  },
  'S.503b': {
    name: 'Hướng tác dụng của biển',
    des: 'để chỉ đồng thời hai hướng tác dụng (Trái và phải)',
  },
  'S.503c': {
    name: 'Hướng tác dụng của biển',
    des: 'Để chỉ hướng tác dụng của biển là hướng vuông góc với chiều đi',
  },
  'S.503d': {
    name: 'Hướng tác dụng của biển',
    des: 'Để chỉ hướng tác dụng của biển là hướng song song với chiều đi',
  },
  'S.503e': {
    name: 'Hướng tác dụng của biển',
    des: 'Để chỉ đồng thời hai hướng tác dụng (trước và sau) nơi đặt biển báo nhắc lại lệnh cấm dừng và cấm đỗ xe.',
  },
  'S.503f': {
    name: 'Hướng tác dụng của biển',
    des: 'Để chỉ hướng tác dụng của biển là hướng song song với chiều đi',
  },
  'S.504': {
    name: 'Làn đường',
    des: 'Để chỉ làn đường chịu hiệu lục của biển báo hay tín hiệu đường',
  },
  'S.505a': {
    name: 'Loại xe',
    des: 'Để chỉ loại xe chịu hiệu lực của biển báo cấm, biển hiệu lệnh hay biển chỉ dẫn',
  },
  'S.505b': {
    name: 'Loại xe hạn chế qua cầu',
    des: 'Để chỉ các loại xe tải chịu hiệu lực của biển báo và tải trọng toàn bộ xe cho phép (bao gồm tải trọng bản thân xe và khối lượng chuyên chở cho phép) tương ứng với mỗi loại xe không phụ thuộc và số lượng trục.',
  },
  'S.505c': {
    name: 'Tải trọng trục hạn chế qua cầu',
    des: 'Để chỉ các loại xe tải có tải trọng trục lớn nhất cho phép tương ứng với mỗi loại trục (trục đơn, trục kép, trục ba)',
  },
  'S.506a': {
    name: 'Hướng đường ưu tiên',
    des: 'Để chỉ dẫn cho người tham gia giao thông trên đường này biết hướng đường ưu tiên ở ngã tư',
  },
  'S.506b': {
    name: 'Hướng đường ưu tiên',
    des: 'Để chỉ dẫn cho người tham gia giao thông trên đường này biết hướng đường ưu tiên ở ngã tư',
  },
  'S.507': {
    name: 'Hướng rẽ',
    des: 'Để báo trước cho người tham gia giao thông biết chỗ rẽ nguy hiểm và để chỉ hướng rẽ',
  },
  'S.508a': {
    name: 'Biểu thị thời gian',
    des: 'Nhằm quy định phạm vi thời gian hiệu lực của các biển báo cấm, biển hiệu lệnh cho phù hợp yêu cầu',
  },
  'S.508b': {
    name: 'Biểu thị thời gian',
    des: 'Nhằm quy định phạm vi thời gian hiệu lực của các biển báo cấm, biển hiệu lệnh cho phù hợp yêu cầu',
  },
  'S.509a': {
    name: 'Thuyết minh biển chính',
    des: 'Để bổ sung cho biển số W.239 "đường cáp điện ở phía trên", biển này chỉ rõ chiều cao cho các phương tiện đi qua an toàn.',
  },
  'S.509b': {
    name: 'Thuyết minh biển chính',
    des: 'Để bổ sung cho biển số P.130 "Cấm dừng, đỗ xe" Biển số P.131 (a,b,c) "cấm đỗ xe"',
  },
  'S.510': {
    name: 'Chú ý đường trơn có băng tuyết',
    des: 'Để cảnh báo đường trơn, có tuyết trong những ngày trời có tuyết.',
  },
  'S.H,3a': {
    name: 'Hướng tác dụng của biển',
    des: 'Để chỉ hướng tác dụng của biển là hướng vuông góc với chiều đi. Trên các tuyến đường đối ngoại và các tuyến đường có nhiều người đi lại.',
  },
  'S.H,3b': {
    name: 'Hướng tác dụng của biển',
    des: 'Để chỉ đồng thời hai hướng tác dụng (trái và phải). Trên các tuyến đường đối ngoại và các tuyến đường có nhiều làn đường',
  },
  'S.H,3c': {
    name: 'Hướng tác dụng của biển',
    des: 'Để chỉ hướng tác dụng của biển là hướng vuông góc với chiều đi. Trên các tuyến đường đối ngoại và các tuyến đường có nhiều người đi lại.',
  },
  'S.G,7': {
    name: 'Chỉ dẫn tới địa điểm cắm trại',
    des: 'Để chỉ dẫn tới địa điểm cắm trại',
  },
  'S.G,8': {
    name: 'Chỉ dẫn tới nhà trọ',
    des: 'Chỉ dẫn tới nhà trọ',
  },
  'S.G,9b': {
    name: 'Chỉ dẫn tới điểm đỗ xe dành cho lái xe muốn dử dụng phương tiện công cộng',
    des: 'Chỉ dẫn tới điểm đỗ xe dành cho lái xe muốn dử dụng phương tiện công cộng',
  },
  'S.G,11a': {
    name: 'Chỉ dẫn số lượng làn và hướng đi cho từng làn xe',
    des: 'Chỉ dẫn số lượng làn và hướng đi cho từng làn xe. Các biển này phải có số mũi tên bằng số lượng làn xe đi cùng hướng và phải chỉ dẫn số lượng làn xe của hướng đi sắp tới.',
  },
  'S.G,11c': {
    name: 'Chỉ dẫn số lượng làn và hướng đi cho từng làn xe',
    des: 'Chỉ dẫn số lượng làn và hướng đi cho từng làn xe. Các biển này phải có số mũi tên bằng số lượng làn xe đi cùng hướng và phải chỉ dẫn số lượng làn xe của hướng đi sắp tới.',
  },
  'S.G,12a': {
    name: 'Biển chỉ dẫn làn đường không lưu thông',
    des: 'Để chỉ dẫn cho lái xe biết làn đường không lưu thông',
  },
  'S.G,12b': {
    name: 'Biển chỉ dẫn làn đường không lưu thông',
    des: 'Để chỉ dẫn cho lái xe biết làn đường không lưu thông',
  },
  'S.H,6': {
    name: 'Biển báo phụ "Ngoại Lệ"',
    des: 'Để chỉ các trường hợp mà biển cấm hoặc hạn chế được coi là không áp dụng đặc biệt cho một nhóm đối tượng tham gia giao thông nào đó.',
  },
  'IE.450a': {
    name: 'Sơ đồ, khoảng cách đến nút giao với đường dẫn vào đường cao tốc',
    des: 'Chỉ dẫn khoảng cách đến nút giao với đường dẫn vào đường cao tốc ',
  },
  'IE.450b': {
    name: 'Sơ đồ, khoảng cách đến nút giao với đường dẫn vào đường cao tốc',
    des: 'Biển này đặt cách nút giao với đường dẫn vào đường cao tốc tối thiểu bằng tầm nhìn một chiều của cấp đường trên đường xe đang chạy ',
  },
  'IE.452': {
    name: 'Bắt đầu đường cao tốc',
    des: 'Biển này được thể hiện trên nền xanh lá cây, chữ màu trắng, bao gồm các thông tin về tên và ký hiệu đường cao tốc, giá trị hạn chế tốc độ tối đa và tốc độ tối thiểu. ',
  },
  'IE.453': {
    name: 'Kết thúc đường cao tốc',
    des: 'Chỉ dẫn điểm kết thúc đường cao tốc.',
  },
  'IE.456a': {
    name: 'Trạm dừng nghỉ',
    des: 'Khoảng cách đến trạm dừng nghỉ',
  },
  'IE.467a': {
    name: 'Nhập làn',
    des: 'Chỉ dẫn vị trí nhập làn',
  },
  'IE.467b': {
    name: 'Nhập làn cách 250m',
    des: 'Chỉ dẫn vị trí nhập làn cách 250m',
  },
  'IE.468a': {
    name: 'Chướng ngại vật phía trước',
    des: 'Chỉ dẫn đi theo hướng bên trái',
  },
  'IE.468b': {
    name: 'Chướng ngại vật phía trước',
    des: 'Chỉ dẫn đi được cả hai hướng',
  },
  'IE.468c': {
    name: 'Chướng ngại vật phía trước',
    des: 'Chỉ dẫn đi theo hướng bên phải',
  },
  'IE.469a': {
    name: 'Tiêu phản quang',
    des: 'Chỉ dẫn hướng rẽ (bên phải) để nhắc người điều khiển phương tiện chuẩn bị đổi hướng đi khi sắp vào đường cong nguy hiểm, có bán kính cong nhỏ',
  },
  'IE.469b': {
    name: 'Tiêu phản quang',
    des: 'Chỉ dẫn hướng rẽ (bên trái) để nhắc người điều khiển phương tiện chuẩn bị đổi hướng đi khi sắp vào đường cong nguy hiểm, có bán kính cong nhỏ',
  },
  'V1.1': {
    name: 'Vạch phân chia hai chiều xe chạy (vạch tim đường), dạng vạch đơn, đứt nét',
    des: 'Áp dụng: dùng để phân chia hai chiều xe chạy ngược chiều nhau ở những đoạn đường có từ 2 làn xe trở lên, không có dải phân cách giữa. Xe được phép cắt qua để sử dụng làn ngược chiều từ cả hai phía.',
  },
  'V1.2': {
    name: 'Vạch phân chia hai chiều xe chạy (vạch tim đường), dạng vạch đơn, nét liền',
    des: 'Áp dụng: dùng để phân chia hai chiều xe chạy cho đường có 2 hoặc 3 làn xe, không có dải phân cách giữa; xe không được lấn làn, không được đè lên vạch.',
  },
  'V1.3': {
    name: 'Vạch phân chia hai chiều xe chạy ngược chiều (vạch tim đường), dạng vạch đôi, nét liền',
    des: 'Dùng để phân chia hai chiều xe chạy cho đường có từ 4 làn xe trở lên, không có dải phân cách giữa, xe không được lấn làn, không được đè lên vạch. - Trường hợp các đường có 2 hoặc 3 làn xe, dùng để nhấn mạnh sự nguy hiểm.',
  },
  'V1.4': {
    name: 'Vạch phân chia hai chiều xe chạy, dạng vạch đôi gồm một vạch nét liền, một vạch nét đứt',
    des: 'Dùng để phân chia hai chiều xe chạy cho đường có từ 4 làn xe trở lên, không có dải phân cách giữa, xe không được lấn làn, không được đè lên vạch. - Trường hợp các đường có 2 hoặc 3 làn xe, dùng để nhấn mạnh sự nguy hiểm.',
  },
  'V2.1': {
    name: 'Vạch phân chia các làn xe cùng chiều, dạng vạch đơn, đứt nét',
    des: 'Vạch dùng để phân chia các làn xe chạy cùng chiều. Gặp vạch này người điểu khiển phương tiện giao thông cơ giới đường bộ được phép chuyển làn đường qua vạch',
  },
  'V2.2': {
    name: 'Vạch phân chia các làn xe cùng chiều, dạng vạch đơn, liền nét.',
    des: 'Vạch dùng để phân chia các làn xe cùng chiều trong trường hợp không cho phép xe chuyển làn hoặc dử dụng làn khác, xe không được lấn làn, không được đè lên vạch',
  },
  'V2.3': {
    name: 'Vạch giới hạn làn đường dành riêng hoặc làn đường ưu tiên',
    des: 'Vạch giới hạn làn đường dành riêng cho một loại xe cơ giới nhất định (vạch liền nét), các loại xe khác không được đi vào làn xe này trừ những trường hợp khẩn cấp .\r\nVạch giới hạn làn đường ưu tiên cho một loại xe cơ giới nhất định (vạch đứt nét), các xe khác có thể sử dụng làn đường này nhưng phải nhường đường cho xe được ưu tiên sử dụng làn khi xuất hiện loại xe này trên làn xe.\r\nXe trên làn đường dành riêng hoặc làn đường ưu tiên có thể cắt qua các vạch này khi làn đường hoặc phần đường xe chạy liền kề không cấm sử dụng loại xe này. Quy cách: Vạch màu trắng; có chiều rộng 30cm.',
  },
  'V2.4': {
    name: 'Vạch phân chia các làn xe cùng chiều (Vạch kép: một vạch liền, một vạch đứt)',
    des: 'dùng để phân chia các làn xe cùng chiều, xe trên làn đường tiếp giáp với vạch đứt nét được phép cắt qua khi cần thiết; xe trên làn đường tiếp giáp với vạch liền nét không được lấn làn hoặc đè lên vạch.',
  },
  'V7.1': {
    name: 'Vạch dừng xe',
    des: 'Dùng để xác định vị trí dừng xe để chờ tín hiệu cho phép đi tiếp. Vạch dùng để xác định vị trí người điều khiển phương tiện phải dừng lại khi có tín hiệu đèn đỏ hoặc khi có biển số R.122. Vạch cũng dùng để xác định vị trí người điều khiển phải dừng lại trong các điều kiện nhất định ở một số vị trí như: trên nhánh dẫn tới nút giao cùng mức với đường sắt, trên làn chờ rẽ trái trong phạm vi nút giao, trước vị trí vạch người đi bộ qua đường.',
  },
  'V7.6': {
    name: 'Vạch chỉ dẫn sắp đến chỗ có bố trí vạch đi bộ qua đường',
    des: 'Vạch có dạng hình thoi, màu trắng, báo hiệu sắp đến chỗ có bố trí vạch đi bộ qua đường, để cảnh báo người lái xe phải nhường đường cho người đi bộ.',
  },
  'V7.8': {
    name: 'Vạch xác định khoảng cách xe trên đường.',
    des: 'Vạch 7.8 là vạch dùng để xác định khoảng cách trên đường, giúp cho lái xe biết cần phải giãn cách cự ly để đảm bảo an toàn với xe chạy phía trước. Vạch thường được sử dụng trên đường ôtô cao tốc.',
  },
  'V9.2': {
    name: 'Vạch quy định vị trí dừng đỗ của phương tiện giao thông công cộng trên đường',
    des: 'Vạch 9.2 quy định vị trí dừng xe của các phương tiện vận tải hành khách công cộng trên đường như xe buýt, xe tắc xi ...',
  },
  'V9.3': {
    name: 'Vạch mũi tên chỉ hướng trên mặt đường',
    des: 'Vạch mũi tên chỉ hướng trên mặt đường được sử dụng để chỉ hướng xe phải đi. Mũi tên chỉ hướng chủ yếu sử dụng ở các nút giao có tách nhập làn và trên đường có nhiều làn xe. Mũi tên cũng có thể được sử dụng cho các phần đường xe chạy một chiều để xác nhận hướng giao thông.',
  },
  1: {
    name: 'Đèn cảnh báo phanh tay',
    des: 'Ý nghĩa: Có thể cần phanh tay đang kéo lên trong khi Bạn đạp ga.\r\nXử lý: Kiểm tra ngay tình trạng phanh tay.',
  },
  2: {
    name: 'Đèn cảnh báo nhiệt độ',
    des: 'Ý nghĩa: Nhiệt độ động cơ cao hơn mức tiêu chuẩn (động cơ nóng quá mức). Có thể do các nguyên nhân:\r\n– Hết nước làm mát hoặc hệ thống nước làm mát gặp trục trặc.\r\n– Bộ ổn nhiệt hoặc quạt thông gió có thể đang bật liên tục, làm cho động cơ ngốn xăng nhiều hơn.',
  },
  3: {
    name: 'Đèn cảnh báo áp dầu ở mức thấp',
    des: '– Áp suất dầu trong động cơ có thể quá thấp (thiếu dầu).\r\n– Bơm dầu có thể bị hỏng hoặc đường vào bị tắc.\r\n– Dầu nhớt đang sử dụng có thể có độ nhớt sai so với khuyến cáo của hãng xe.',
  },
  4: {
    name: 'Đèn cảnh báo trợ lực lái điện',
    des: 'Ý nghĩa:\r\n– Cảm biến (sensor) trợ lực có thể bị lỗi hoặc hỏng.\r\n– Hệ thống trợ lực lái điện EPS có thể bị trục trặc.',
  },
  5: {
    name: 'Đèn cảnh báo túi khí',
    des: 'Ý nghĩa: Hệ thống túi khí bị trục trặc hoặc một hay nhiều túi khi bị vô hiệu hóa bằng tay.\r\nXử lý: Mang xe đi kiểm tra ở một trung tâm dịch vụ có giấy chứng nhận.',
  },
  6: {
    name: 'Cảnh báo lỗi ắc-quy',
    des: 'Ý nghĩa: Ắc quy chưa được sạc hoặc sạc không đúng cách. Tín hiệu này thường xuất hiện khi động cơ đang tắt.\r\nXử lý: Kiểm tra và sạc lại ắc quy đúng cách.',
  },
  7: {
    name: 'Cảnh báo khóa vô lăng',
    des: 'Ý nghĩa: Vô lăng bị khóa.\r\nXử lý: Kiểm tra khóa vô lăng.',
  },
  8: {
    name: 'Đèn báo bật công tắc khóa điện',
    des: 'Ý nghĩa: Khóa điện đang ở trạng thái “khóa”.\r\nXử lý: Mở (bật) công tắc khóa điện.',
  },
  9: {
    name: 'Đèn báo chưa thắt dây an toàn',
    des: 'Ý nghĩa: Một hoặc nhiều dây an toàn (seatbell) chưa được thắt lại.\r\nXử lý: Kiểm tra và thắt dây an toàn ở các ghế ngồi.',
  },
  10: {
    name: 'Đèn báo cửa xe chưa đóng',
    des: 'Ý nghĩa: Một hoặc nhiều cửa xe chưa được đóng kín đúng cách.\r\nXử lý: Kiểm tra và đóng kín tất cả cửa xe.\r\n',
  },
  11: {
    name: 'Đèn báo nắp capo xe bị mở',
    des: 'Ý nghĩa: Nắp ca-pô chưa được đóng kín đúng cách.\r\nXử lý: Kiểm tra và đóng kín nắp ca-pô.',
  },
  12: {
    name: 'Đèn báo cốp xe đang mở',
    des: 'Ý nghĩa: Cốp sau xe chưa được đóng kín đúng cách.\r\nXử lý: Kiểm tra và đóng kín cốp xe.',
  },
  13: {
    name: 'Đèn cảnh báo lỗi động cơ, khí thải',
    des: 'Ý nghĩa: Động cơ gặp trục trặc khiến lượng khí thải cao hơn mức tiêu chuẩn. Điều này có thể do:\r\n– Động cơ bị hỏng.\r\n– Một cảm biến nào đó của động cơ bị lỗi hoặc bị hỏng.\r\nXử lý: Đưa xe đi kiểm tra.',
  },
  14: {
    name: 'Đèn cảnh báo bộ lọc hạt diesel',
    des: 'Đèn cảnh báo bộ lọc hạt diesel\r\nÝ nghĩa: Bộ lọc hạt diesel hoạt động không tốt khiến lượng khí thải cao hơn tiêu chuẩn.\r\nXử lý: Đưa xe đi kiểm tra.',
  },
  15: {
    name: 'Đèn cảnh báo cần gạt kính chắn gió tự động',
    des: 'Ý nghĩa: Cần gạt tự động cho kính chắn gió có thể bị lỗi.\r\nXử lý: Kiểm tra tình trạng cần gạt.\r\n',
  },
  16: {
    name: 'Đèn báo sấy nóng bugi/ dầu diesel',
    des: 'Ý nghĩa: Bugi đang sấy nóng dầu giúp xe dễ khởi động, đặc biệt trong điều kiện thời tiết lạnh.\r\nXử lý: Đợi cho đến khi đèn hết sáng mới khởi động xe. Nếu đèn sáng quá lâu thì có thể do trời quá lạnh hoặc bugi bị lỗi.',
  },
  17: {
    name: 'Đèn báo áp suất dầu ở mức thấp',
    des: '',
  },
  18: {
    name: 'Đèn cảnh báo phanh chống bó cứng ABS',
    des: 'Ý nghĩa: Các cảm biến ở bánh xe phát hiện Hệ thống chống bó cứng phanh (ABS – Anti-Lock Brake System) không hoạt động tốt, một số nguyên nhân khác:\r\n– Một trong các cảm biến ABS quá bẩn hoặc bị hỏng.\r\n– Xe bị sa lầy trong bùn, tuyết hoặc bánh xe xoay tít một chỗ.\r\n– Người lái xe thực hiện một pha “đốt lốp” và dừng xe đủ nhanh để “đánh lừa” hệ thống ABS.\r\nXử lý: Nên mang xe đi kiểm tra.',
  },
  19: {
    name: 'Đèn cảnh báo tắt hệ thống cân bằng điện tử',
    des: 'Ý nghĩa: Hệ thống cân bằng thân xe đang hoạt động. Khi đường trơn trượt, hệ thống này giúp xe cân bằng (chống bị trượt), tăng độ bám đường khi phải đánh lái nhiều.\r\nXử lý: Đa số xe có nút tắt hệ thống cân bằng điện tử (dành cho các tài xe không thích chức năng này hoặc những người thích “drift”). Đối với người lái xe thông thường, không nên tắt đèn này.\r\n',
  },
  20: {
    name: 'Đèn cảnh báo áp suất lốp ở mức thấp',
    des: 'Ý nghĩa: Một hoặc nhiều lốp xe đang bị thiếu hơi.\r\nXử lý: Kiểm tra các lốp xe và bơm hơi đúng tiêu chuẩn.',
  },
  21: {
    name: 'Đèn báo cảm ứng mưa',
    des: 'Ý nghĩa: Cảm ứng mưa có thể bị lỗi.\r\nXử lý: Đưa xe đi kiểm tra nếu cần thiết.',
  },
  22: {
    name: 'Đèn cảnh báo má phanh',
    des: 'Ý nghĩa: Má phanh của một hoặc một số bánh xe bị mòn quá chuẩn.\r\nXử lý: Đưa xe đi kiểm tra để thay má phanh, đảm bảo an toàn.',
  },
  23: {
    name: 'Đèn cảnh báo tan băng cửa sổ sau',
    des: 'Ý nghĩa: Ở các nước lạnh, đèn này báo rằng cần làm tăng ban ở cửa sổ sau xe.\r\nXử lý: Làm tan băng để đảm bảo lái xe an toàn.',
  },
  24: {
    name: 'Đèn cảnh báo lỗi hộp số tự động',
    des: 'Ý nghĩa: Hộp số tự động đang gặp lỗi.\r\nXử lý: Không nên lái xe khi đèn này báo sáng để đảm bảo an toàn. Nên gọi cứu hộ đưa xe đi kiểm tra ngay.',
  },
  25: {
    name: 'Đèn cảnh báo lỗi hệ thống treo',
    des: 'Ý nghĩa: Hệ thống treo của xe đang gặp trục trặc.\r\nXử lý: Nên mang xe đi kiểm tra.',
  },
  26: {
    name: 'Đèn cảnh báo giảm sóc',
    des: 'Ý nghĩa: Hệ thống giảm xóc có thể gặp lỗi hoặc xe đang chở quá tải.\r\nXử lý: Kiểm tra tải trọng của xe, mang xe đi kiểm tra nếu chở không quá tải trọng mà đèn vẫn sáng.',
  },
  27: {
    name: 'Đèn cảnh báo cánh gió sau',
    des: 'Ý nghĩa: Cánh gió sau có thể ở vị trí không đúng tiêu chuẩn, có thể làm mất cân bằng hoặc giảm tốc độ xe.\r\nXử lý: Kiểm tra và điều chỉnh vị trí cánh gió sau. Mang xe đi kiểm tra nếu không thể tự điều chỉnh được.',
  },
  28: {
    name: 'Báo lỗi đèn ngoại thất',
    des: 'Ý nghĩa: Một hoặc một số đèn ở ngoài thân xe đang bị lỗi.\r\nXử lý: Kiểm tra các đèn ngoài thân xe.',
  },
  29: {
    name: 'Cảnh báo đèn phanh',
    des: 'Ý nghĩa: Đèn phanh xe bị lỗi (không sáng khi đạp phanh).\r\nXử lý: Kiểm tra và sửa chữa/thay thế ngay để đảm bảo an toàn',
  },
  30: {
    name: 'Đèn báo cảm ứng mưa và ánh sáng',
    des: 'Ý nghĩa: Đèn cảm ứng mưa và ánh sáng có thể bị lỗi.\r\nXử lý: Mang xe đi kiểm tra nếu đèn này không tắt sau thời gian dài.\r\n',
  },
  31: {
    name: 'Đèn báo điều chỉnh khoảng sáng đèn pha',
    des: 'Ý nghĩa: Đèn pha đang bật, điều chỉnh khoảng sáng phù hợp để tránh làm chói mắt xe ngược chiều.\r\nXử lý: Điều chỉnh khoảng sáng phù hợp với điều kiện lái xe.',
  },
  32: {
    name: 'Đèn báo hệ thống chiếu sáng thích ứng',
    des: 'Ý nghĩa: Hệ thống tự động điều khiển chùm sáng hoạt động không tốt.\r\nXử lý: Kiểm tra và sửa chữa/thay thế.',
  },
  33: {
    name: 'Báo lỗi đèn móc kéo',
    des: 'Ý nghĩa: Đèn móc kéo bị lỗi.\r\nXử lý: Kiểm tra và sửa chữa/thay thế.',
  },
  34: {
    name: 'Đèn cảnh báo mui của xe mui trần',
    des: 'Ý nghĩa: Mui xe ở vị trí không đúng tiêu chuẩn.\r\nXử lý: Kiểm tra và điều chỉnh vị trí mui xe. Mang xe đi kiểm tra nếu không thể tự điều chỉnh.',
  },
  35: {
    name: 'Báo chìa khóa không nằm trong ổ',
    des: 'Ý nghĩa: Không có chìa khóa trong ổ khóa xe.\r\nXử lý: Kiểm tra và gắn chìa khóa vào ổ.',
  },
  36: {
    name: 'Đèn cảnh báo chuyển làn đường',
    des: 'Ý nghĩa: Có thể xe đang chạy không đúng làn đường, chệch làn, có thể nguy hiểm.\r\nXử lý: Kiểm tra và điều khiển xe đi đúng làn đường để đảm bảo an toàn.',
  },
  37: {
    name: 'Đèn báo nhấn chân côn',
    des: 'Ý nghĩa: Người lái xe đạp chân côn chưa đúng cách, bị dính chân côn hoặc chân côn chưa sát.\r\nXử lý: Thả chân côn và đạp lại.',
  },
  38: {
    name: 'Đèn báo nước rửa kính ở mức thấp',
    des: 'Ý nghĩa: Thiếu nước rửa kính.\r\nXử lý: Châm thêm nước rửa kính để đảm bảo an toàn khi lái xe.',
  },
  39: {
    name: 'Đèn sương mù sau',
    des: 'Ý nghĩa: Đèn sương mù phía sau xe đang mở.\r\nXử lý: Tắt nếu trời không có sương mù.\r\n',
  },
  40: {
    name: 'Đèn sương mù trước',
    des: 'Ý nghĩa: Đèn sương mù phía trước xe đang mở.\r\nXử lý: Tắt nếu trời không có sương mù.',
  },
  41: {
    name: 'Đèn báo bật hệ thống điều khiển hành trình',
    des: 'Ý nghĩa: Hệ thống điều khiển hành trình đang mở.\r\nXử lý: Tắt hệ thống điều khiển hành trình nếu cần thiết.',
  },
  42: {
    name: 'Đèn báo nhấn chân phanh',
    des: '',
  },
  43: {
    name: 'Đèn báo sắp hết nhiên liệu',
    des: 'Ý nghĩa: Xăng hoặc dầu sắp hết.\r\nXử lý: Tìm ngay cây xăng gần nhất để tiếp thêm nhiên liệu.',
  },
  44: {
    name: 'Đèn báo rẽ',
    des: '',
  },
  45: {
    name: 'Đèn báo chế độ lái mùa đông',
    des: 'Ý nghĩa: Xe đang ở trong chế độ lái mua đông (đường có băng tuyết và trơn trượt).\r\nXử lý: Nên sử dụng chế độ này khi lái xe vào mùa đông hoặc điều kiện thời tiết lạnh.',
  },
  46: {
    name: 'Đèn báo thông tin',
    des: 'Ý nghĩa: Xe thông báo thông tin bằng tín hiệu hoặc hiển thị trên bảng điện tử.\r\nXử lý: Kiểm tra thông tin trên bảng điện tử.',
  },
  47: {
    name: 'Đèn báo trời sương giá',
    des: 'Ý nghĩa: Cảm biến thời tiết của xe phát hiện thời tiết bên ngoài đang có sương giá.\r\nXử lý: Nên quan sát kỹ và hạn chế tốc độ để lái xe an toàn.',
  },
  48: {
    name: 'Đèn báo khóa điều khiển từ xa sắp hết pin',
    des: 'Ý nghĩa: Khóa điều khiển từ xa sắp hết pin.\r\nXử lý: Kiểm tra và sạc lại khóa.',
  },
  49: {
    name: 'Đèn cảnh báo khoảng cách',
    des: 'Ý nghĩa: Khoảng cách của xe so với xe khác đang quá gần, có thể nguy hiểm.\r\nXử lý: Điều khiển xe đảm bảo khoảng cách an toàn nhất.',
  },
  50: {
    name: 'Đèn cảnh báo bật đèn pha',
    des: 'Ý nghĩa: Đèn pha đang bật, điều này có thể gây mất tầm nhìn của xe ngược chiều hoặc vi phạm luật giao thông nếu đang đi trong đô thị/khu vực dân cư.\r\nXử lý: Điều chỉnh khoảng sáng của đèn pha hoặc tắt đèn pha nếu không cần thiết.',
  },
  51: {
    name: 'Đèn báo thông tin đèn xi nhan',
    des: 'Đèn báo thông tin đèn xi nhan',
  },
  52: {
    name: 'Cảnh báo lỗi bộ chuyển đổi xúc tác',
    des: 'Ý nghĩa: Bộ chuyển đối xúc tác gặp trực trặc, nguyên nhân thường gặp nhất là do hệ thống đánh lửa bị yếu khiến nhiên liệu không được đốt cháy hết.\r\n(Bộ chuyển đổi xúc tác có hình dạng giống như ống pô, bên trong chứa các kim loại quý – chất xúc tác cho phản ứng hóa học đốt cháy xăng dư và CO thành hơi nước và CO2 ít độc hại cho môi trường.)\r\nXử lý: Mang xe đi kiểm tra.\r\n',
  },
  53: {
    name: 'Đèn báo phanh đỗ xe',
    des: 'Ý nghĩa: Phanh tay đang được kéo lên.\r\nXử lý: Hạ phanh tay xuống trước khi muốn xe chạy',
  },
  54: {
    name: 'Đèn báo hỗ trợ đỗ xe',
    des: 'Đèn báo hỗ trợ đỗ xe',
  },
  55: {
    name: 'Đèn báo xe cần bảo dưỡng',
    des: 'Ý nghĩa: Xe cần được bảo dưỡng: thay dầu, các bộ lọc theo định kỳ,…\r\nXử lý: Mang xe đi kiểm tra và tiến hành bảo dưỡng cần thiết.\r\n',
  },
  56: {
    name: 'Đèn báo nước vào bộ lọc nhiên liệu',
    des: 'Ý nghĩa: Có nước trong bộ lọc nhiên liệu.\r\nXử lý: Để một thời gian cho nước tự bay hơi (nếu ít). Nếu nước nhiều cần mang xe đi kiểm tra.\r\n',
  },
  57: {
    name: 'Đèn báo tắt hệ thống túi khí',
    des: '',
  },
  58: {
    name: 'Đèn báo lỗi xe',
    des: 'Ý nghĩa: Một hoặc một số bộ phận của xe có thể gặp sự cố.\r\nXử lý: Mang xe đi kiểm tra.',
  },
  59: {
    name: 'Đèn báo bật đèn cos',
    des: 'Ý nghĩa: Đèn chiếu gần đang mở.\r\nXử lý: Tắt nếu quên không tắt đèn này.\r\n',
  },
  60: {
    name: 'Đèn báo bộ lọc gió bị bẩn',
    des: 'Ý nghĩa: Lọc gió bị bám nhiều bụi bẩn.\r\nXử lý: Kiểm tra và vệ sinh lọc gió.',
  },
  61: {
    name: 'Đèn báo chế độ lái tiết kiệm nhiên liệu',
    des: 'Ý nghĩa: Xe đang ở trong chế độ lái tiết kiệm nhiện liệu.\r\nXử lý: Tắt chế độ này nếu không cần thiết.',
  },
  62: {
    name: 'Đèn báo bật hệ thống hỗ trợ đổ đèo',
    des: 'Ý nghĩa: Hệ thống hỗ trợ đổ đèo đang được bật.\r\nXử lý: Tắt chế độ này khi đã hoàn thành đổ đèo.',
  },
  63: {
    name: 'Đèn cảnh báo lõi bộ lọc nhiên liệu',
    des: 'Ý nghĩa: Có thể có nước hoặc cặn bẩn trong bộ lọc nhiên liệu.\r\nXử lý: Mang xe đi kiểm tra.\r\n',
  },
  64: {
    name: 'Đèn cảnh báo giới hạn tốc độ',
    des: 'Ý nghĩa: Có thể xe đang chạy quá tốc độ giới hạn.\r\nXử lý: Điều khiển xe đúng tốc độ giới hạn.',
  },
};

export default signMap;
