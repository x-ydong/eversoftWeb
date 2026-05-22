
var info = '必填！',
  Obj = {
    steps: [
      {
        target: '#kh',
        content: info
      },
      {
        target: '#pbcl',
        content: info,
        params: {
          placement: 'top'
        }
      },
      {
        target: '#zbfs',
        content: info
      },
      {
        target: '#lps',
        content: info,
        params: {
          placement: 'top'
        }
      },
      {
        target: '#zzlx',
        content: info
      },
      {
        target: '#ks',
        content: info,
        params: {
          placement: 'top'
        }
      },
      {
        target: '#xlcc',
        content: info,
        params: {
          placement: 'top'
        }
      },
      {
        target: '#sh',
        content: info,
        params: {
          placement: 'top'
        }
      },
      {
        target: '#cgs',
        content: info,
        params: {
          placement: 'top'
        }
      }
    ],
    myOptions: {
      useKeyboardNavigation: false, //是否可用键盘来控制前进后退...
      labels: {
        buttonSkip: '退出',
        buttonPrevious: '上一个',
        buttonNext: '下一个',
        buttonStop: '结束'
      }
    }
  }

export default Obj