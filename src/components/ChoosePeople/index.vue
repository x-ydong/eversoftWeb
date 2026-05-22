<template>
  <div class="choose-people">
    <div class="main">
      <div class="people-tree">
        <div class="search">
          <el-input
            v-model="searchMsg"
            style="width:75%"
            prefix-icon="el-icon-search"
            placeholder="搜索成员"
          />
        </div>
        <div class="tree-body">
          <el-tree
            ref="peopleTree"
            :data="peopleTree"
            :props="props"
            default-expand-all
            show-checkbox
            node-key="id"
            highlight-current
            check-strictly
            :filter-node-method="filterPeople"
            @check-change="handleCheckChange"
          />
        </div>
      </div>
      <div class="people-selected">
        <div class="selected-top">
          <div class="select-num">
            <div class="label">已选</div>
            <div class="num">（{{ peopleSelected.length }}）</div>
          </div>
          <el-button
            plain
            type="danger"
            size="mini"
            @click="handleEmpty"
          >清空
          </el-button>
        </div>
        <div class="selected-body">
          <div v-for="item in peopleSelected" :key="item.id" class="selected-item">
            <div class="name">{{ item.name }}</div>
            <el-button
              size="mini"
              @click="del(item)"
            >删除
            </el-button>
          </div>
        </div>
      </div>
    </div>
    <div class="bottom-btns">
      <el-button @click="$layer.close(layerid)">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </div>
</template>

<script>
import bus from '@/utils/bus'

import {
  getPeopleTree
} from '@/api/OA/administeration/getPeopleTree'

export default {
  name: 'ChoosePeople',
  props: {
    fieldName: {// 按钮名称
      type: String,
      default: ''
    },
    multiple: {// 是否多选
      type: Boolean,
      default: false
    },
    // 本弹窗的id
    layerid: {
      type: String,
      default: ''
    },
    deptField: {// 不同页面调用时所对应的部门字段
      type: String,
      default: ''
    },
    peopleField: {// 不同页面调用时所对应的人字段
      type: String,
      default: ''
    },
    methodName: {// 不同页面调用触发的函数名
      type: String,
      required: true
    },
    selectType: {// 选择模式 0人 1部门 2人和部门
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      searchMsg: '',
      props: {
        label: 'name',
        children: 'children',
        disabled: 'disabled'
      },
      peopleSelected: [],
      peopleTree: [
        {
          name: '小红',
          id: 1,
          disabled: true,
          children: [
            {
              name: '小绿',
              id: 1.1
            }
          ]
        },
        {
          name: '小黄',
          id: 2,
          disabled: true,
          children: [
            {
              name: '小兰',
              id: 2.1
            }
          ]
        },
        {
          name: '大红',
          id: 3,
          disabled: true,
          children: [
            {
              name: '大绿',
              id: 3.1
            }
          ]
        }
      ]

    }
  },
  watch: {
    searchMsg(val) {
      this.$refs.peopleTree.filter(val)
    }
  },
  mounted() {
    this.getPeopleTree()
    if (this.selectType === 0) { // 只选择人员

    } else if (this.selectType === 1) { // 只选择部门

    } else { // 部门和人员都能选

    }
  },
  methods: {
    //   获取树数据
    async getPeopleTree() {
      function fn(data) {
        if (data.children) {
          const arr = data.children.filter(item => item.type === 1)
          data.children.forEach(item => { item.disabled = true })
          arr.forEach(item => { item.disabled = false })
          data.children.forEach(item => { if (item.children) fn(item) })
        }
      }
      const res = await getPeopleTree()
      if (res.success) {
        res.data.content.forEach(item => {
          item.disabled = true
          fn(item)
        });
        this.peopleTree = res.data.content
      }
    },
    //   勾选
    handleCheckChange(val) {
      this.peopleSelected = this.$refs.peopleTree.getCheckedNodes()
    },
    // 搜索
    filterPeople(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    },
    // 清空
    handleEmpty() {
      this.$refs.peopleTree.setCheckedKeys([])
    },
    del(item) {
      this.peopleSelected = this.peopleSelected.filter(it => it.id !== item.id)
      this.$refs.peopleTree.setCheckedKeys([...this.peopleSelected.map(item => item.id)])
    },
    submit() {
      if (this.peopleSelected.length === 0) {
        return this.$message.warning('请选择数据')
      }
      if (!this.multiple && this.selectType !== 2 && this.peopleSelected.length > 1) {
        return this.$message.error('此处只能单选')
      }
      // if (!this.multiple && this.selectType === 2 && this.peopleSelected.length > 1) {
      //   if ('ppp') {
      //     return this.$message.error('此处部门只能单选')
      //   }
      //   if ('ddd') {
      //     return this.$message.error('此处人员只能单选')
      //   }
      // }
      // const obj = {}
      // if (this.selectType === 0) {
      //   obj[this.peopleField] = []
      // } else if (this.selectType === 1) {
      //   obj[this.deptField] = []
      // } else {
      //   if (this.deptField) {
      //     obj[this.deptField] = []
      //   }
      //   if (this.peopleField) {
      //     obj[this.peopleField] = []
      //   }
      // }
      // bus.$emit(this.methodName, obj)

      bus.$emit(this.methodName, { fieldName: this.fieldName, data: this.peopleSelected })
      this.$layer.close(this.layerid)
    }
  }

}
</script>

<style lang='scss' scoped>

    .choose-people {
        width: 100%;
        height: 100%;
        color: #7f7f7f;
        .main {
            height: calc( 100% - 63px );
            display: flex;
            padding: 12px 25px;
            border-top: 1px solid #ececec;
            .people-tree,
            .people-selected {
                border: 1px solid #ececec;
                flex: 1;
                flex-shrink: 0;
            }
            .people-tree {
                padding: 10px;
                .search {
                    margin-bottom: 10px;
                }
                .tree-body {
                    height: calc( 100% - 40px );
                    overflow-y: scroll;
                    .el-tree {
                        ::v-deep .is-disabled {
                            display: none!important;
                        }
                    }
                }

            }
            .people-selected {
                .selected-top {
                    padding: 11px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    border-bottom: 1px solid #ececec;
                    .select-num {
                        display: flex;
                        align-items: center;
                    }
                }
                .selected-body {
                    height: calc( 100% - 51px );
                    overflow-y: scroll;
                    .selected-item {
                        padding: 10px 20px;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        border-bottom: 1px solid #ececec;
                    }
                }
            }
        }
        .bottom-btns {
            padding: 15px 20px;
            border-top: 1px solid #ececec;
            display: flex;
            justify-content: flex-end;
        }
    }
</style>
