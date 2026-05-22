<template>
  <!-- 开树 -->
  <div class="open-size">
    <div class="tab">
      <div v-for="(item, index) in opensize" :key="index" class="item">
        <el-radio
          v-model="tabVal"
          :label="item.value"
          @change="handleCurrent(index)"
        >{{ item.name }}</el-radio>
      </div>
    </div>

    <!-- 当前开数的图片 -->
    <div class="imgs">
      <div
        v-for="(item, imgIdx) in currentOpen.imgs"
        :key="imgIdx"
        class="img-block"
      >
        <el-image :src="item.url" fit="contain" />
        <div class="size">
          <div class="left">
            <div class="name">{{ currentOpen.name }}</div>
            <div class="add" @click="item.showInput = true">添加</div>
          </div>
          <div class="right">
            <div
              v-for="(it, sizeIdx) in item.size"
              :key="sizeIdx"
              class="size-item"
            >
              <el-radio v-model="sizeVal" :label="it.size" @change="img =item.url">{{
                it.size
              }}</el-radio>
              <div
                v-show="!it.isDefault"
                class="delsize"
                @click="delSize(item, it)"
              >
                X
              </div>
            </div>
          </div>
          <div v-show="item.showInput" class="size-input">
            <div class="sizeinput-block">
              <el-input v-model="sizeLength" />
              <div>*</div>
              <el-input v-model="sizeWidth" />
            </div>
            <div class="btns">
              <el-button
                type="info"
                plain
                size="mini"
                @click="addSize(item)"
              >确定</el-button>
              <el-button
                type="info"
                plain
                size="mini"
                @click="item.showInput = false"
              >取消</el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="submit-btns">
      <el-button
        type="info"
        size="mini"
        plain
        @click="submit(1)"
      >确定</el-button>
      <el-button type="info" size="mini" plain @click="submit(0)">取消</el-button>
    </div>
  </div>
</template>

<script>
import {
  getOpensize,
  addOpensize,
  delOpensize
} from '@/api/opensize/opensize.js'
export default {
  name: 'OpenSize',
  data() {
    return {
      tabVal: '',
      sizeLength: '',
      sizeWidth: '',
      sizeVal: '',
      img: '',
      opensize: [
        // 1
        {
          value: 1,
          name: '1开',
          imgs: [
            {
              url: require('@/assets/images/opensize/1_A.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 2
        {
          value: 2,
          name: '2开',
          imgs: [
            {
              url: require('@/assets/images/opensize/2_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/2_B.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 3
        {
          value: 3,
          name: '3开',
          imgs: [
            {
              url: require('@/assets/images/opensize/3_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/3_B.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/3_C.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 4
        {
          value: 4,
          name: '4开',
          imgs: [
            {
              url: require('@/assets/images/opensize/4_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/4_B.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/4_C.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 5
        {
          value: 5,
          name: '5开',
          imgs: [
            {
              url: require('@/assets/images/opensize/5_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/5_B.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 6
        {
          value: 6,
          name: '6开',
          imgs: [
            {
              url: require('@/assets/images/opensize/6_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/6_B.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/6_C.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 7
        {
          value: 7,
          name: '7开',
          imgs: [
            {
              url: require('@/assets/images/opensize/7_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/7_B.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/7_C.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 8
        {
          value: 8,
          name: '8开',
          imgs: [
            {
              url: require('@/assets/images/opensize/8_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/8_B.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 9
        {
          value: 9,
          name: '9开',
          imgs: [
            {
              url: require('@/assets/images/opensize/9_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/9_B.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/9_C.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 10
        {
          value: 10,
          name: '10开',
          imgs: [
            {
              url: require('@/assets/images/opensize/10_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/10_B.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/10_C.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 11
        {
          value: 11,
          name: '11开',
          imgs: [
            {
              url: require('@/assets/images/opensize/11_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/11_B.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 12
        {
          value: 12,
          name: '12开',
          imgs: [
            {
              url: require('@/assets/images/opensize/12_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/12_B.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/12_C.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 13
        {
          value: 13,
          name: '13开',
          imgs: [
            {
              url: require('@/assets/images/opensize/13_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/13_B.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 14
        {
          value: 14,
          name: '14开',
          imgs: [
            {
              url: require('@/assets/images/opensize/14_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/14_B.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/14_C.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 15
        {
          value: 15,
          name: '15开',
          imgs: [
            {
              url: require('@/assets/images/opensize/15_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/15_B.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/15_C.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 16
        {
          value: 16,
          name: '16开',
          imgs: [
            {
              url: require('@/assets/images/opensize/16_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/16_B.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 18
        {
          value: 18,
          name: '18开',
          imgs: [
            {
              url: require('@/assets/images/opensize/18_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/18_B.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 20
        {
          value: 20,
          name: '20开',
          imgs: [
            {
              url: require('@/assets/images/opensize/20_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/20_B.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 21
        {
          value: 21,
          name: '21开',
          imgs: [
            {
              url: require('@/assets/images/opensize/21_A.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 24
        {
          value: 24,
          name: '24开',
          imgs: [
            {
              url: require('@/assets/images/opensize/24_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/24_B.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/24_C.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/24_D.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 25
        {
          value: 25,
          name: '25开',
          imgs: [
            {
              url: require('@/assets/images/opensize/25_A.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 26
        {
          value: 26,
          name: '26开',
          imgs: [
            {
              url: require('@/assets/images/opensize/26_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/26_B.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/26_C.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 27
        {
          value: 27,
          name: '27开',
          imgs: [
            {
              url: require('@/assets/images/opensize/27_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/27_B.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/27_C.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 28
        {
          value: 28,
          name: '28开',
          imgs: [
            {
              url: require('@/assets/images/opensize/28_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/28_B.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 30
        {
          value: 30,
          name: '30开',
          imgs: [
            {
              url: require('@/assets/images/opensize/30_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/30_B.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/30_C.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 32
        {
          value: 32,
          name: '32开',
          imgs: [
            {
              url: require('@/assets/images/opensize/32_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/32_B.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 36
        {
          value: 36,
          name: '36开',
          imgs: [
            {
              url: require('@/assets/images/opensize/36_A.jpg'),
              size: [],
              showInput: false
            },
            {
              url: require('@/assets/images/opensize/36_B.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 40
        {
          value: 40,
          name: '40开',
          imgs: [
            {
              url: require('@/assets/images/opensize/40_A.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 50
        {
          value: 50,
          name: '50开',
          imgs: [
            {
              url: require('@/assets/images/opensize/50_A.jpg'),
              size: [],
              showInput: false
            }
          ]
        },
        // 64
        {
          value: 64,
          name: '64开',
          imgs: [
            {
              url: require('@/assets/images/opensize/64_A.jpg'),
              size: [],
              showInput: false
            }
          ]
        }
      ],
      // 当前点击
      currentOpen: {}
    }
  },
  mounted() {
    this.currentOpen = this.opensize[0]
    this.tabVal = this.currentOpen.value
    this.handleCurrent(0)
  },
  methods: {
    // 当前开数
    async handleCurrent(index) {
      this.sizeVal = ''
      this.currentOpen = this.opensize[index]
      const res = await getOpensize(this.currentOpen.value)
      if (res.success) {
        this.currentOpen.imgs.forEach(item => {
          item.size = []
          res.data.content.forEach(it => {
            if (item.url.includes(it.img)) {
              item.size.push(it)
            }
          })
        })
      }
    },
    // 添加
    async addSize(item) {
      if (!this.validSize(this.sizeLength, this.sizeWidth)) return

      const obj = {
        img: item.url.match(/\d+\_[A-Z]{1}/)[0],
        open: this.tabVal,
        isDefault: false,
        size: `${this.sizeLength}*${this.sizeWidth}`
      }
      const res = await addOpensize(obj)
      if (res.success) {
        item.size.push(res.data.content)
        item.showInput = false
      }
    },
    // 删除
    async delSize(item, it) {
      const res = await delOpensize(it.id)
      if (res.success) {
        item.size = item.size.filter(size => size.id !== it.id)
      }
    },
    // 校验
    validSize(L, W) {
      const reg = /^[1-9]\d+$/
      if (!reg.test(L) || !reg.test(W)) {
        this.$message.error('长 宽必须是正整数')
        return false
      } else {
        return true
      }
    },
    // 最后确定
    submit(val) {
      if (val) {
        if (!this.sizeVal) return this.$message.error('请选择开数')
        this.$emit('receiveSize', {
          open: this.tabVal,
          size: this.sizeVal,
          openSizeImg: this.img.match(/\d+\_[A-Z]/)[0]
        })
      } else {
        this.$emit('receiveSize')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.open-size {
  .tab {
    display: flex;
    flex-wrap: wrap;
    padding: 10px 5px 0;
    background-color: #eeeeee;
    border: 1px solid #cccccc;
    box-shadow: 2px 2px 2px #cccccc, 2px 2px 2px inset #ffffff;
    .item {
      width: 60px;
      margin: 0 4px 3px 0;
      .el-radio {
        color: #4d4f53;
      }
      &:hover .el-radio {
        color: #1e1e1e;
        font-weight: bold;
      }
    }
  }
  .imgs {
    display: flex;
    background-color: #eeeeee;
    padding: 10px;
    box-shadow: 2px 2px 2px #cccccc, 2px 2px 2px inset #ffffff;
    margin-top: 10px;
    border: 1px solid #cccccc;
    min-height: 300px;
    .img-block {
      width: 250px;
      margin-right: 15px;
      .el-image {
        width: 100%;
      }
      .size {
        display: flex;
        align-items: center;
        padding: 10px 0;
        position: relative;
        .left {
          width: 70px;
          div {
            text-align: center;
          }
          .name {
            font-size: 16px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .add {
            cursor: pointer;
            &:hover {
              color: #84bff6;
            }
          }
        }
        .right {
          flex: 1;
          .size-item {
            display: flex;
            align-items: center;
            margin-bottom: 5px;

            .el-radio {
              margin-right: 10px;
            }
            .delsize {
              width: 14px;
              height: 14px;
              border-radius: 50%;
              color: red;
              text-align: center;
              line-height: 14px;
              font-size: 14px;
              background-color: #f9f9fb;
              cursor: pointer;
              &:hover {
                width: 16px;
                height: 16px;
                line-height: 16px;
                background-color: #4d4f53;
                color: #ffffff;
              }
            }
          }
        }
        .size-input {
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 100%;
          height: 100%;
          background-color: #eeeeee;
          .sizeinput-block {
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            margin-bottom: 5px;
            ::v-deep .el-input {
              width: auto;
            }
            ::v-deep .el-input__inner {
              height: 23px;
              width: 88px;
            }
            div {
              padding: 2px;
            }
          }
          .btns {
            display: flex;
            align-items: center;
            justify-content: center;
            .el-button {
              margin-right: 5px;
            }
          }
        }
      }
    }
  }
  .submit-btns {
    display: flex;
    justify-content: center;
    align-items: center;
    padding-top: 10px;
  }
}
</style>
